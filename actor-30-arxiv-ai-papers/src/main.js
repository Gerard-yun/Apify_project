import { Actor, log } from 'apify';

function getTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].replace(/\s+/g, ' ').trim() : null;
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { query = 'LLM agent', category = '', sortBy = 'submittedDate', maxResults = 20 } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxResults) || 20, 300));
  const qParts = [`all:${String(query || 'AI').trim()}`];
  if (category && String(category).trim()) qParts.push(`cat:${String(category).trim()}`);

  const params = new URLSearchParams({
    search_query: qParts.join(' AND '),
    start: '0',
    max_results: String(limit),
    sortBy: sortBy || 'submittedDate',
    sortOrder: 'descending',
  });

  const res = await fetch(`https://export.arxiv.org/api/query?${params.toString()}`, {
    headers: { 'User-Agent': 'ArXiv-Preprints-MCP/1.0' },
  });
  if (!res.ok) throw new Error(`arXiv API error ${res.status}`);
  const xml = await res.text();

  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) || [];
  const results = entries.map((e) => {
    const idUrl = getTag(e, 'id') || '';
    const arxivId = idUrl.split('/abs/').pop() || idUrl;
    const authors = (e.match(/<name>[\s\S]*?<\/name>/gi) || []).map((a) => a.replace(/<\/?name>/gi, '').trim());
    const cats = (e.match(/<category[^>]+term=["']([^"']+)["']/gi) || []).map((c) => (c.match(/term=["']([^"']+)["']/i) || [])[1]).filter(Boolean);
    const pdfMatch = e.match(/<link[^>]+title=["']pdf["'][^>]+href=["']([^"']+)["']/i) || e.match(/<link[^>]+href=["']([^"']+)["'][^>]+title=["']pdf["']/i);
    return {
      arxivId,
      title: getTag(e, 'title'),
      abstract: getTag(e, 'summary'),
      authors: authors.slice(0, 20),
      primaryCategory: cats[0] ?? null,
      categories: cats,
      published: getTag(e, 'published'),
      updated: getTag(e, 'updated'),
      absUrl: idUrl || null,
      pdfUrl: pdfMatch ? pdfMatch[1] : (arxivId ? `https://arxiv.org/pdf/${arxivId}.pdf` : null),
    };
  });

  log.info(`Extracted ${results.length} arXiv papers.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'paper-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { fetchedCount: results.length, query, category, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
