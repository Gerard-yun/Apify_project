import { Actor, log } from 'apify';
import { gotScraping } from 'crawlee';

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : null;
}

function parseSitemapXml(xml) {
  const childSitemaps = [];
  const urls = [];
  const smMatches = xml.match(/<sitemap\b[^>]*>[\s\S]*?<\/sitemap>/gi) || [];
  for (const b of smMatches) {
    const loc = extractTag(b, 'loc');
    if (loc) childSitemaps.push(loc);
  }
  const urlMatches = xml.match(/<url\b[^>]*>[\s\S]*?<\/url>/gi) || [];
  for (const b of urlMatches) {
    const loc = extractTag(b, 'loc');
    if (loc) {
      urls.push({
        url: loc,
        lastmod: extractTag(b, 'lastmod'),
        changefreq: extractTag(b, 'changefreq'),
        priority: extractTag(b, 'priority'),
      });
    }
  }
  return { childSitemaps, urls };
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    domains = ['apify.com'],
    includePathSubstring = '',
    modifiedSince = '',
    maxUrls = 100,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}
  let proxyConfig = null;
  try { proxyConfig = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const limit = Math.max(1, Math.min(Number(maxUrls) || 100, 5000));
  const subLower = String(includePathSubstring || '').trim().toLowerCase();
  const since = String(modifiedSince || '').trim();

  const results = [];
  const seenUrls = new Set();

  for (const raw of (Array.isArray(domains) ? domains : [])) {
    if (results.length >= limit) break;
    let s = String(raw || '').trim();
    if (!s) continue;
    if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
    let parsed;
    try { parsed = new URL(s); } catch { continue; }
    const domain = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    const origin = `${parsed.protocol}//${parsed.hostname}`;

    const queue = [];
    const visitedSitemaps = new Set();

    if (/\.xml(\?|$)/i.test(parsed.pathname)) {
      queue.push(parsed.href);
    } else {
      // Check robots.txt first
      try {
        const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
        const rob = await gotScraping({ url: `${origin}/robots.txt`, proxyUrl, timeout: { request: 12000 }, throwHttpErrors: false });
        if (rob.statusCode === 200 && rob.body) {
          for (const line of String(rob.body).split(/\r?\n/)) {
            const m = line.match(/^\s*Sitemap:\s*(\S+)/i);
            if (m) queue.push(m[1].trim());
          }
        }
      } catch {}
      if (queue.length === 0) queue.push(`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`);
    }

    let sitemapsProcessed = 0;
    while (queue.length > 0 && results.length < limit && sitemapsProcessed < 25) {
      const smUrl = queue.shift();
      if (visitedSitemaps.has(smUrl)) continue;
      visitedSitemaps.add(smUrl);
      sitemapsProcessed += 1;

      try {
        const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
        const res = await gotScraping({ url: smUrl, proxyUrl, timeout: { request: 15000 }, throwHttpErrors: false });
        if (res.statusCode !== 200 || !res.body) continue;
        const { childSitemaps, urls } = parseSitemapXml(String(res.body));
        for (const child of childSitemaps) {
          if (!visitedSitemaps.has(child)) queue.push(child);
        }
        for (const u of urls) {
          if (seenUrls.has(u.url)) continue;
          if (subLower && !u.url.toLowerCase().includes(subLower)) continue;
          if (since && u.lastmod && u.lastmod.slice(0, 10) < since) continue;
          seenUrls.add(u.url);
          results.push({ domain, ...u, sourceSitemap: smUrl });
          if (results.length >= limit) break;
        }
      } catch (err) {
        log.debug(`Sitemap fetch error ${smUrl}`, { message: err.message });
      }
    }
  }

  log.info(`Extracted ${results.length} URLs.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'url-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { urlsExtracted: results.length, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
