import zlib from 'node:zlib';
import { Actor, log } from 'apify';
import { gotScraping } from 'crawlee';

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : null;
}

function classifyUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const segments = u.pathname.split('/').filter(Boolean);
    const topSection = segments[0] ? `/${segments[0].toLowerCase()}` : '/';
    const p = u.pathname.toLowerCase();
    let contentType = 'page';
    if (/\/(blog|news|articles?|posts?|insights?|journal)\b/.test(p)) contentType = 'blog';
    else if (/\/(docs?|documentation|guides?|api|reference|wiki|help|support)\b/.test(p)) contentType = 'docs';
    else if (/\/(products?|shop|store|item|p\/)\b/.test(p)) contentType = 'product';
    else if (/\/(collections?|categor(y|ies)|tags?)\b/.test(p)) contentType = 'category';
    else if (/\/(pricing|plans|enterprise)\b/.test(p)) contentType = 'pricing';
    else if (/\/(privacy|terms|legal|cookie|gdpr|security)\b/.test(p)) contentType = 'legal';
    else if (segments.length === 0) contentType = 'homepage';
    return { pathDepth: segments.length, topSection, contentType };
  } catch {
    return { pathDepth: 0, topSection: '/', contentType: 'page' };
  }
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
      const lastmod = extractTag(b, 'lastmod');
      let daysSinceModified = null;
      if (lastmod) {
        const ms = Date.parse(lastmod);
        if (!Number.isNaN(ms)) daysSinceModified = Math.max(0, Math.floor((Date.now() - ms) / (86400 * 1000)));
      }
      const imageCount = (b.match(/<image:image\b/gi) || []).length;
      const newsTitle = extractTag(b, 'news:title');
      urls.push({
        url: loc,
        lastmod,
        daysSinceModified,
        isRecentlyUpdated: daysSinceModified !== null && daysSinceModified <= 30,
        changefreq: extractTag(b, 'changefreq'),
        priority: extractTag(b, 'priority') ? Number(extractTag(b, 'priority')) : null,
        imageCount,
        newsTitle,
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
    excludePathPatterns = [],
    modifiedSince = '',
    sortByLastmod = true,
    maxUrls = 100,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}
  let proxyConfig = null;
  try { proxyConfig = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const limit = Math.max(1, Math.min(Number(maxUrls) || 100, 5000));
  const subLower = String(includePathSubstring || '').trim().toLowerCase();
  const excludes = (Array.isArray(excludePathPatterns) ? excludePathPatterns : [])
    .map((e) => String(e || '').trim().toLowerCase())
    .filter(Boolean);
  const since = String(modifiedSince || '').trim();

  const results = [];
  const seenUrls = new Set();
  const sectionCounts = {};
  const robotsDisallows = {};
  let totalSitemapsProcessed = 0;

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

    if (/\.xml(\.gz)?(\?|$)/i.test(parsed.pathname)) {
      queue.push(parsed.href);
    } else {
      try {
        const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
        const rob = await gotScraping({ url: `${origin}/robots.txt`, proxyUrl, timeout: { request: 12000 }, throwHttpErrors: false });
        if (rob.statusCode === 200 && rob.body) {
          const disallows = [];
          for (const line of String(rob.body).split(/\r?\n/)) {
            const sm = line.match(/^\s*Sitemap:\s*(\S+)/i);
            if (sm) queue.push(sm[1].trim());
            const ds = line.match(/^\s*Disallow:\s*(\S+)/i);
            if (ds && disallows.length < 25) disallows.push(ds[1].trim());
          }
          robotsDisallows[domain] = disallows;
        }
      } catch {}
      if (queue.length === 0) queue.push(`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`, `${origin}/sitemap.xml.gz`);
    }

    let sitemapsProcessed = 0;
    while (queue.length > 0 && results.length < limit && sitemapsProcessed < 30) {
      const smUrl = queue.shift();
      if (visitedSitemaps.has(smUrl)) continue;
      visitedSitemaps.add(smUrl);
      sitemapsProcessed += 1;
      totalSitemapsProcessed += 1;

      try {
        const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
        const isGzipUrl = /\.gz(\?|$)/i.test(smUrl);
        const res = await gotScraping({
          url: smUrl,
          proxyUrl,
          responseType: isGzipUrl ? 'buffer' : 'text',
          timeout: { request: 15000 },
          throwHttpErrors: false,
        });
        if (res.statusCode !== 200 || !res.body) continue;

        let xmlText = '';
        if (isGzipUrl && Buffer.isBuffer(res.body)) {
          try { xmlText = zlib.gunzipSync(res.body).toString('utf8'); } catch { xmlText = res.body.toString('utf8'); }
        } else {
          xmlText = String(res.body);
        }

        const { childSitemaps, urls } = parseSitemapXml(xmlText);
        for (const child of childSitemaps) {
          if (!visitedSitemaps.has(child)) queue.push(child);
        }
        for (const u of urls) {
          if (seenUrls.has(u.url)) continue;
          const urlLower = u.url.toLowerCase();
          if (subLower && !urlLower.includes(subLower)) continue;
          if (excludes.some((ex) => urlLower.includes(ex))) continue;
          if (since && u.lastmod && u.lastmod.slice(0, 10) < since) continue;
          seenUrls.add(u.url);

          const tax = classifyUrl(u.url);
          sectionCounts[tax.topSection] = (sectionCounts[tax.topSection] || 0) + 1;

          results.push({
            domain,
            ...u,
            ...tax,
            sourceSitemap: smUrl,
            extractedAt: new Date().toISOString(),
          });
          if (results.length >= limit) break;
        }
      } catch (err) {
        log.debug(`Sitemap fetch error ${smUrl}`, { message: err.message });
      }
    }
  }

  if (sortByLastmod) {
    results.sort((a, b) => String(b.lastmod || '').localeCompare(String(a.lastmod || '')));
  }

  log.info(`Extracted ${results.length} URLs across ${totalSitemapsProcessed} sitemaps.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'url-extracted', count: results.length }); } catch {}
  }

  const topSections = Object.entries(sectionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([section, count]) => ({ section, count }));

  await Actor.setValue('SUMMARY', {
    urlsExtracted: results.length,
    sitemapsProcessed: totalSitemapsProcessed,
    recentlyUpdatedCount: results.filter((r) => r.isRecentlyUpdated).length,
    topSections,
    robotsDisallows,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
