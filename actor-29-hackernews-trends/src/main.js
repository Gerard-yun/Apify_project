import { Actor, log } from 'apify';

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { query = 'AI', category = 'story', minPoints = 50, daysBack = 30, maxResults = 50 } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 500));
  const numFilters = [];
  if (Number(minPoints) > 0) numFilters.push(`points>=${Number(minPoints)}`);
  if (Number(daysBack) > 0) {
    const cutoffSec = Math.floor(Date.now() / 1000) - Number(daysBack) * 86400;
    numFilters.push(`created_at_i>=${cutoffSec}`);
  }

  const results = [];
  for (let page = 0; page < 6 && results.length < limit; page += 1) {
    const hitsPerPage = Math.min(100, limit - results.length);
    const params = new URLSearchParams({
      tags: category || 'story',
      hitsPerPage: String(hitsPerPage),
      page: String(page),
    });
    if (query && String(query).trim()) params.set('query', String(query).trim());
    if (numFilters.length > 0) params.set('numericFilters', numFilters.join(','));

    const res = await fetch(`https://hn.algolia.com/api/v1/search?${params.toString()}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'HN-Trends-MCP/1.0' },
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`HN Algolia API error ${res.status}: ${txt.slice(0, 300)}`);
    }
    const data = await res.json();
    const hits = data.hits ?? [];
    if (hits.length === 0) break;

    for (const h of hits) {
      results.push({
        objectID: h.objectID ?? null,
        title: h.title ?? null,
        url: h.url ?? null,
        author: h.author ?? null,
        points: h.points ?? 0,
        numComments: h.num_comments ?? 0,
        createdAt: h.created_at ?? null,
        tags: h._tags ?? [],
        hnUrl: h.objectID ? `https://news.ycombinator.com/item?id=${h.objectID}` : null,
      });
      if (results.length >= limit) break;
    }
    if (page + 1 >= (data.nbPages ?? 1)) break;
  }

  log.info(`Extracted ${results.length} Hacker News stories.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'story-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { fetchedCount: results.length, query, category, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
