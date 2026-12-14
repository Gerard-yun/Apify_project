import { Actor, log } from 'apify';

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { queries = ['Nvidia', 'OpenAI', 'Apify'], language = 'en', resultsPerQuery = 1 } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const lang = String(language || 'en').trim().toLowerCase().replace(/[^a-z-]/g, '') || 'en';
  const perQ = Math.max(1, Math.min(Number(resultsPerQuery) || 1, 10));
  const headers = { Accept: 'application/json', 'User-Agent': 'Wikipedia-RAG-MCP/1.0 (https://apify.com)' };

  const results = [];
  const seen = new Set();

  for (const rawQ of (Array.isArray(queries) ? queries : [])) {
    const q = String(rawQ || '').trim();
    if (!q) continue;

    const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=${perQ}&namespace=0&format=json`;
    const sRes = await fetch(searchUrl, { headers }).catch(() => null);
    if (!sRes || !sRes.ok) continue;
    const sJson = await sRes.json();
    const titles = Array.isArray(sJson?.[1]) ? sJson[1] : [];

    for (const title of titles) {
      const key = `${lang}:${title.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const sumUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`;
      const r = await fetch(sumUrl, { headers }).catch(() => null);
      if (!r || !r.ok) continue;
      const d = await r.json();

      results.push({
        query: q,
        language: lang,
        title: d.title ?? title,
        pageId: d.pageid ?? null,
        wikibaseItem: d.wikibase_item ?? null,
        description: d.description ?? null,
        extract: d.extract ?? null,
        thumbnailUrl: d.thumbnail?.source ?? null,
        coordinates: d.coordinates ?? null,
        lastModified: d.timestamp ?? null,
        pageUrl: d.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      });
    }
  }

  log.info(`Extracted ${results.length} Wikipedia articles.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'page-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { articlesExtracted: results.length, language: lang, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
