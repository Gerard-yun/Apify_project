import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';

function extractSchemaTypes($) {
  const types = new Set();
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const parsed = JSON.parse($(el).html() || '{}');
      const items = Array.isArray(parsed) ? parsed : (parsed['@graph'] || [parsed]);
      for (const item of items) {
        if (!item) continue;
        const t = item['@type'];
        if (Array.isArray(t)) t.forEach((x) => types.add(String(x)));
        else if (t) types.add(String(t));
      }
    } catch {}
  });
  return Array.from(types);
}

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    startUrls = ['https://apify.com'],
    crawlSubpages = true,
    maxPages = 10,
    maxConcurrency = 10,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const limit = Math.max(1, Math.min(Number(maxPages) || 10, 500));
  const normalizedStarts = (Array.isArray(startUrls) ? startUrls : [])
    .map((u) => {
      const s = typeof u === 'string' ? u.trim() : (u?.url || '').trim();
      if (!s) return null;
      return /^https?:\/\//i.test(s) ? s : `https://${s}`;
    })
    .filter(Boolean);

  const allowedHosts = new Set(
    normalizedStarts.map((u) => {
      try { return new URL(u).hostname.toLowerCase(); } catch { return null; }
    }).filter(Boolean)
  );

  let proxyConfiguration;
  try { proxyConfiguration = await Actor.createProxyConfiguration(proxyInput); } catch (err) { log.warning('Proxy fallback', { message: err.message }); }

  let auditedCount = 0;
  let scoreSum = 0;
  let totalIssues = 0;

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxRequestsPerCrawl: limit,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 25)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $, response, crawler: c }) {
      const pageUrl = request.loadedUrl || request.url;
      const statusCode = response?.statusCode ?? 200;
      const title = ($('title').first().text() || '').trim();
      const metaDesc = ($('meta[name="description"]').attr('content') || '').trim();
      const canonical = ($('link[rel="canonical"]').attr('href') || '').trim() || null;
      const robots = ($('meta[name="robots"]').attr('content') || '').trim() || null;
      const viewport = ($('meta[name="viewport"]').attr('content') || '').trim() || null;
      const lang = ($('html').attr('lang') || '').trim() || null;
      const ogTitle = ($('meta[property="og:title"]').attr('content') || '').trim() || null;
      const ogImage = ($('meta[property="og:image"]').attr('content') || '').trim() || null;
      const twitterCard = ($('meta[name="twitter:card"]').attr('content') || '').trim() || null;

      const h1s = [];
      $('h1').each((_, el) => { const t = $(el).text().replace(/\s+/g, ' ').trim(); if (t) h1s.push(t); });
      const h2Count = $('h2').length;
      const h3Count = $('h3').length;

      let totalImages = 0;
      let imagesMissingAlt = 0;
      $('img').each((_, el) => {
        totalImages += 1;
        const alt = ($(el).attr('alt') || '').trim();
        if (!alt) imagesMissingAlt += 1;
      });

      const internalLinks = [];
      let externalLinksCount = 0;
      $('a[href]').each((_, el) => {
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;
        try {
          const abs = new URL(href, pageUrl);
          if (!['http:', 'https:'].includes(abs.protocol)) return;
          abs.hash = '';
          if (allowedHosts.has(abs.hostname.toLowerCase())) {
            internalLinks.push(abs.href);
          } else {
            externalLinksCount += 1;
          }
        } catch {}
      });

      const schemaTypes = extractSchemaTypes($);
      const wordCount = ($('body').text() || '').split(/\s+/).filter(Boolean).length;

      // Compute actionable SEO issues & 0-100 score
      const issues = [];
      let score = 100;
      if (!title) { issues.push('Missing <title> tag'); score -= 18; }
      else if (title.length < 30 || title.length > 65) { issues.push(`Title length (${title.length}) outside optimal 30-65 chars`); score -= 6; }

      if (!metaDesc) { issues.push('Missing meta description'); score -= 14; }
      else if (metaDesc.length < 70 || metaDesc.length > 165) { issues.push(`Meta description length (${metaDesc.length}) outside optimal 70-165 chars`); score -= 5; }

      if (h1s.length === 0) { issues.push('Missing H1 heading'); score -= 12; }
      else if (h1s.length > 1) { issues.push(`Multiple H1 headings (${h1s.length})`); score -= 5; }

      if (!canonical) { issues.push('Missing canonical link tag'); score -= 8; }
      if (!viewport) { issues.push('Missing mobile viewport meta tag'); score -= 8; }
      if (!lang) { issues.push('Missing html lang attribute'); score -= 4; }
      if (!ogTitle || !ogImage) { issues.push('Incomplete OpenGraph tags (og:title / og:image)'); score -= 6; }
      if (schemaTypes.length === 0) { issues.push('No JSON-LD Schema.org structured data found'); score -= 6; }
      if (imagesMissingAlt > 0) { issues.push(`${imagesMissingAlt} image(s) missing alt attribute`); score -= Math.min(10, imagesMissingAlt * 2); }
      if (robots && /noindex/i.test(robots)) { issues.push('Page has noindex directive'); score -= 10; }
      score = Math.max(0, score);

      auditedCount += 1;
      scoreSum += score;
      totalIssues += issues.length;

      await Actor.pushData({
        url: pageUrl,
        statusCode,
        seoScore: score,
        title: title || null,
        titleLength: title.length,
        metaDescription: metaDesc || null,
        metaDescLength: metaDesc.length,
        canonical,
        robots,
        lang,
        hasViewport: Boolean(viewport),
        h1Count: h1s.length,
        h1Text: h1s[0] ?? null,
        h2Count,
        h3Count,
        wordCount,
        totalImages,
        imagesMissingAlt,
        internalLinksCount: internalLinks.length,
        externalLinksCount,
        hasOpenGraph: Boolean(ogTitle && ogImage),
        twitterCard,
        schemaTypes,
        issueCount: issues.length,
        issues,
        capturedAt: new Date().toISOString(),
      });

      try { await Actor.charge({ eventName: 'page-audited', count: 1 }); } catch {}

      if (crawlSubpages && internalLinks.length > 0) {
        await c.addRequests(Array.from(new Set(internalLinks)).slice(0, 50));
      }
    },
  });

  await crawler.run(normalizedStarts);
  const avgSeoScore = auditedCount > 0 ? Math.round(scoreSum / auditedCount) : 0;
  log.info(`Audited ${auditedCount} pages | avg SEO score: ${avgSeoScore}/100 | total issues: ${totalIssues}.`);

  await Actor.setValue('SUMMARY', {
    pagesAudited: auditedCount,
    avgSeoScore,
    totalIssuesFound: totalIssues,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
