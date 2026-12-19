import { Actor, log } from 'apify';

function detectPostType(title = '', tags = []) {
  const t = String(title || '');
  if (tags.includes('show_hn') || /^Show HN:/i.test(t)) return 'Show HN';
  if (tags.includes('ask_hn') || /^Ask HN:/i.test(t)) return 'Ask HN';
  if (/^Launch HN:/i.test(t)) return 'Launch HN';
  if (/^Tell HN:/i.test(t)) return 'Tell HN';
  return 'Story';
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    query = 'AI',
    category = 'story',
    sortBy = 'relevance',
    minPoints = 50,
    minComments = 0,
    daysBack = 30,
    generateMarkdownDigest = true,
    maxResults = 50,
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 500));
  const numFilters = [];
  if (Number(minPoints) > 0) numFilters.push(`points>=${Number(minPoints)}`);
  if (Number(minComments) > 0) numFilters.push(`num_comments>=${Number(minComments)}`);
  if (Number(daysBack) > 0) {
    const cutoffSec = Math.floor(Date.now() / 1000) - Number(daysBack) * 86400;
    numFilters.push(`created_at_i>=${cutoffSec}`);
  }

  const endpoint = sortBy === 'date'
    ? 'https://hn.algolia.com/api/v1/search_by_date'
    : 'https://hn.algolia.com/api/v1/search';

  const results = [];
  const nowMs = Date.now();

  for (let page = 0; page < 6 && results.length < limit; page += 1) {
    const hitsPerPage = Math.min(100, limit - results.length);
    const params = new URLSearchParams({
      tags: category || 'story',
      hitsPerPage: String(hitsPerPage),
      page: String(page),
    });
    if (query && String(query).trim()) params.set('query', String(query).trim());
    if (numFilters.length > 0) params.set('numericFilters', numFilters.join(','));

    const res = await fetch(`${endpoint}?${params.toString()}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'HN-Trends-MCP/2.0' },
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`HN Algolia API error ${res.status}: ${txt.slice(0, 300)}`);
    }
    const data = await res.json();
    const hits = data.hits ?? [];
    if (hits.length === 0) break;

    for (const h of hits) {
      const points = h.points ?? 0;
      const numComments = h.num_comments ?? 0;
      const createdMs = h.created_at ? Date.parse(h.created_at) : NaN;
      const hoursAgo = !Number.isNaN(createdMs) ? Number(Math.max(0.1, (nowMs - createdMs) / 3600000).toFixed(1)) : null;
      const pointsPerHour = hoursAgo ? Number((points / hoursAgo).toFixed(2)) : null;
      const commentToPointRatio = points > 0 ? Number((numComments / points).toFixed(2)) : 0;

      // Viral Score (0-100) combining raw upvotes, velocity, and discussion depth
      let viralScore = 0;
      if (points >= 500) viralScore += 40;
      else if (points >= 200) viralScore += 30;
      else if (points >= 100) viralScore += 20;
      else viralScore += 10;

      if (pointsPerHour >= 30) viralScore += 35;
      else if (pointsPerHour >= 10) viralScore += 25;
      else if (pointsPerHour >= 2) viralScore += 15;
      else viralScore += 5;

      if (numComments >= 150) viralScore += 25;
      else if (numComments >= 50) viralScore += 15;
      else if (numComments >= 15) viralScore += 8;
      viralScore = Math.min(100, viralScore);

      let sourceDomain = null;
      if (h.url) {
        try { sourceDomain = new URL(h.url).hostname.replace(/^www\./i, '').toLowerCase(); } catch {}
      }

      results.push({
        objectID: h.objectID ?? null,
        postType: detectPostType(h.title, h._tags ?? []),
        title: h.title ?? null,
        url: h.url ?? null,
        sourceDomain,
        author: h.author ?? null,
        points,
        numComments,
        hoursAgo,
        pointsPerHour,
        commentToPointRatio,
        viralScore,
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

  if (generateMarkdownDigest && results.length > 0) {
    const lines = [
      `# Hacker News Trends Digest — "${query || 'Top Stories'}" (${results.length} stories)`,
      `Generated: ${new Date().toISOString()}`,
      '',
      ...results.slice(0, 30).map((s, idx) => `${idx + 1}. **[${s.title}](${s.url || s.hnUrl})** (${s.postType}) — ${s.points} pts | ${s.numComments} comments | ${s.pointsPerHour ?? 0} pts/hr | [HN Discussion](${s.hnUrl})`),
    ];
    await Actor.setValue('DIGEST_MARKDOWN', lines.join('\n'), { contentType: 'text/markdown; charset=utf-8' });
  }

  const domCounts = {};
  for (const r of results) {
    if (r.sourceDomain) domCounts[r.sourceDomain] = (domCounts[r.sourceDomain] || 0) + 1;
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: results.length,
    query,
    category,
    sortBy,
    showHnCount: results.filter((r) => r.postType === 'Show HN').length,
    avgPoints: results.length > 0 ? Math.round(results.reduce((s, r) => s + r.points, 0) / results.length) : 0,
    topDomains: Object.entries(domCounts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([domain, count]) => ({ domain, count })),
    digestGenerated: generateMarkdownDigest && results.length > 0,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
