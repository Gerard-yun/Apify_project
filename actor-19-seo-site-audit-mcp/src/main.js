import { Actor, log } from 'apify';
import { CheerioCrawler, gotScraping } from 'crawlee';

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

function scoreToGrade(score) {
  if (score >= 95) return 'A+';
  if (score >= 88) return 'A';
  if (score >= 80) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

async function checkDomainFiles(origin, proxyConfig) {
  const res = { hasRobotsTxt: false, hasSitemapInRobots: false, hasSitemapXml: false, sitemapUrls: [] };
  const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
  try {
    const r = await gotScraping({ url: `${origin}/robots.txt`, proxyUrl, timeout: { request: 8000 }, throwHttpErrors: false });
    if (r.statusCode === 200 && r.body) {
      res.hasRobotsTxt = true;
      const matches = [...String(r.body).matchAll(/^sitemap:\s*(.+)$/gim)].map((m) => m[1].trim());
      if (matches.length > 0) {
        res.hasSitemapInRobots = true;
        res.sitemapUrls = matches.slice(0, 5);
      }
    }
  } catch {}

  try {
    const s = await gotScraping({ url: `${origin}/sitemap.xml`, proxyUrl, timeout: { request: 8000 }, throwHttpErrors: false });
    if (s.statusCode === 200 && /<urlset|<sitemapindex/i.test(String(s.body || ''))) {
      res.hasSitemapXml = true;
    }
  } catch {}

  return res;
}

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    startUrls = ['https://apify.com'],
    crawlSubpages = true,
    checkRobotsAndSitemap = true,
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

  // Domain-level robots.txt & sitemap.xml check for first start URL
  let domainHealth = null;
  if (checkRobotsAndSitemap && normalizedStarts.length > 0) {
    try {
      const origin = new URL(normalizedStarts[0]).origin;
      domainHealth = await checkDomainFiles(origin, proxyConfiguration);
    } catch {}
  }

  const pageRecords = [];

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxRequestsPerCrawl: limit,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 25)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $, body, response, crawler: c }) {
      const t0 = Date.now();
      const pageUrl = request.loadedUrl || request.url;
      const statusCode = response?.statusCode ?? 200;
      const htmlStr = typeof body === 'string' ? body : (body ? body.toString('utf8') : '');
      const htmlSizeKb = Number((Buffer.byteLength(htmlStr, 'utf8') / 1024).toFixed(1));
      const responseTimeMs = response?.timings?.phases?.total ?? (Date.now() - t0);

      const isHttps = /^https:\/\//i.test(pageUrl);
      const title = ($('title').first().text() || '').trim();
      const metaDesc = ($('meta[name="description"]').attr('content') || '').trim();
      const canonical = ($('link[rel="canonical"]').attr('href') || '').trim() || null;
      const robots = ($('meta[name="robots"]').attr('content') || '').trim() || null;
      const viewport = ($('meta[name="viewport"]').attr('content') || '').trim() || null;
      const lang = ($('html').attr('lang') || '').trim() || null;
      const hasFavicon = $('link[rel*="icon"]').length > 0;
      const ogTitle = ($('meta[property="og:title"]').attr('content') || '').trim() || null;
      const ogImage = ($('meta[property="og:image"]').attr('content') || '').trim() || null;
      const twitterCard = ($('meta[name="twitter:card"]').attr('content') || '').trim() || null;

      // Hreflang tags
      const hreflangs = [];
      $('link[rel="alternate"][hreflang]').each((_, el) => {
        const hl = ($(el).attr('hreflang') || '').trim();
        if (hl) hreflangs.push(hl);
      });

      // Canonical self-match check
      let canonicalMismatch = false;
      if (canonical) {
        try {
          const canonAbs = new URL(canonical, pageUrl).href.replace(/\/$/, '');
          const selfAbs = pageUrl.replace(/\/$/, '');
          canonicalMismatch = canonAbs !== selfAbs;
        } catch {}
      }

      const h1s = [];
      $('h1').each((_, el) => { const t = $(el).text().replace(/\s+/g, ' ').trim(); if (t) h1s.push(t); });
      const h2Count = $('h2').length;
      const h3Count = $('h3').length;

      // Performance / Core Web Vitals proxy signals
      const renderBlockingScripts = $('head script[src]:not([async]):not([defer]):not([type="module"])').length;
      const stylesheetCount = $('link[rel="stylesheet"]').length;

      let totalImages = 0;
      let imagesMissingAlt = 0;
      let lazyImages = 0;
      $('img').each((_, el) => {
        totalImages += 1;
        const alt = ($(el).attr('alt') || '').trim();
        if (!alt) imagesMissingAlt += 1;
        if (($(el).attr('loading') || '').toLowerCase() === 'lazy') lazyImages += 1;
      });
      const lazyImagesPct = totalImages > 0 ? Math.round((lazyImages / totalImages) * 100) : 100;

      const internalLinks = [];
      let externalLinksCount = 0;
      let nofollowLinksCount = 0;
      $('a[href]').each((_, el) => {
        const href = ($(el).attr('href') || '').trim();
        const rel = ($(el).attr('rel') || '').toLowerCase();
        if (rel.includes('nofollow')) nofollowLinksCount += 1;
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
      const bodyText = ($('body').text() || '').replace(/\s+/g, ' ').trim();
      const wordCount = bodyText ? bodyText.split(' ').filter(Boolean).length : 0;
      const textToHtmlRatioPct = htmlStr.length > 0 ? Number(((bodyText.length / htmlStr.length) * 100).toFixed(1)) : 0;

      // Severity-ranked issues
      const criticalIssues = [];
      const warningIssues = [];
      const passedChecks = [];
      let score = 100;

      if (!isHttps) { criticalIssues.push('Page is not served over HTTPS'); score -= 15; }
      else passedChecks.push('HTTPS enabled');

      if (!title) { criticalIssues.push('Missing <title> tag'); score -= 18; }
      else if (title.length < 30 || title.length > 65) { warningIssues.push(`Title length (${title.length}) outside optimal 30-65 chars`); score -= 6; }
      else passedChecks.push('Optimal <title> length');

      if (!metaDesc) { criticalIssues.push('Missing meta description'); score -= 14; }
      else if (metaDesc.length < 70 || metaDesc.length > 165) { warningIssues.push(`Meta description length (${metaDesc.length}) outside optimal 70-165 chars`); score -= 5; }
      else passedChecks.push('Optimal meta description');

      if (h1s.length === 0) { criticalIssues.push('Missing H1 heading'); score -= 12; }
      else if (h1s.length > 1) { warningIssues.push(`Multiple H1 headings (${h1s.length})`); score -= 5; }
      else passedChecks.push('Single clean H1 heading');

      if (!canonical) { warningIssues.push('Missing canonical link tag'); score -= 7; }
      else if (canonicalMismatch) { warningIssues.push(`Canonical points to a different URL (${canonical})`); score -= 4; }
      else passedChecks.push('Self-referencing canonical tag');

      if (!viewport) { criticalIssues.push('Missing mobile viewport meta tag'); score -= 8; }
      else passedChecks.push('Mobile viewport configured');

      if (!lang) { warningIssues.push('Missing html lang attribute'); score -= 3; }
      if (!hasFavicon) { warningIssues.push('Missing favicon link'); score -= 2; }
      if (!ogTitle || !ogImage) { warningIssues.push('Incomplete OpenGraph tags (og:title / og:image)'); score -= 5; }
      else passedChecks.push('OpenGraph social tags present');

      if (schemaTypes.length === 0) { warningIssues.push('No JSON-LD Schema.org structured data found'); score -= 6; }
      else passedChecks.push(`Schema.org JSON-LD (${schemaTypes.slice(0, 3).join(', ')})`);

      if (imagesMissingAlt > 0) { warningIssues.push(`${imagesMissingAlt}/${totalImages} image(s) missing alt attribute`); score -= Math.min(8, imagesMissingAlt * 2); }
      if (wordCount < 300) { warningIssues.push(`Thin content detected (${wordCount} words < 300)`); score -= 5; }
      if (renderBlockingScripts > 2) { warningIssues.push(`${renderBlockingScripts} render-blocking <script> tags in <head>`); score -= 4; }
      if (robots && /noindex/i.test(robots)) { criticalIssues.push('Page has noindex directive'); score -= 12; }

      score = Math.max(0, score);

      pageRecords.push({
        url: pageUrl,
        statusCode,
        isHttps,
        seoScore: score,
        grade: scoreToGrade(score),
        responseTimeMs,
        htmlSizeKb,
        textToHtmlRatioPct,
        title: title || null,
        titleLength: title.length,
        isDuplicateTitle: false,
        metaDescription: metaDesc || null,
        metaDescLength: metaDesc.length,
        isDuplicateMetaDesc: false,
        canonical,
        canonicalMismatch,
        robots,
        lang,
        hasFavicon,
        hasViewport: Boolean(viewport),
        hreflangCount: hreflangs.length,
        hreflangs: hreflangs.slice(0, 15),
        h1Count: h1s.length,
        h1Text: h1s[0] ?? null,
        h2Count,
        h3Count,
        wordCount,
        totalImages,
        imagesMissingAlt,
        lazyImagesPct,
        renderBlockingScripts,
        stylesheetCount,
        internalLinksCount: new Set(internalLinks).size,
        externalLinksCount,
        nofollowLinksCount,
        hasOpenGraph: Boolean(ogTitle && ogImage),
        twitterCard,
        schemaTypes,
        criticalIssuesCount: criticalIssues.length,
        warningIssuesCount: warningIssues.length,
        criticalIssues,
        warningIssues,
        passedChecks,
        issues: [...criticalIssues, ...warningIssues],
        capturedAt: new Date().toISOString(),
      });

      if (crawlSubpages && internalLinks.length > 0) {
        await c.addRequests(Array.from(new Set(internalLinks)).slice(0, 50));
      }
    },
  });

  await crawler.run(normalizedStarts);

  // Cross-page duplicate Title & Meta Description detection
  const titleCounts = new Map();
  const descCounts = new Map();
  for (const p of pageRecords) {
    if (p.title) titleCounts.set(p.title.toLowerCase(), (titleCounts.get(p.title.toLowerCase()) || 0) + 1);
    if (p.metaDescription) descCounts.set(p.metaDescription.toLowerCase(), (descCounts.get(p.metaDescription.toLowerCase()) || 0) + 1);
  }

  let dupTitles = 0;
  let dupDescs = 0;
  let scoreSum = 0;
  let totalCritical = 0;
  let totalWarnings = 0;

  for (const p of pageRecords) {
    if (p.title && (titleCounts.get(p.title.toLowerCase()) || 0) > 1) {
      p.isDuplicateTitle = true;
      p.warningIssues.push('Duplicate <title> tag detected across multiple pages');
      p.issues.push('Duplicate <title> tag detected across multiple pages');
      p.warningIssuesCount = p.warningIssues.length;
      p.seoScore = Math.max(0, p.seoScore - 5);
      p.grade = scoreToGrade(p.seoScore);
      dupTitles += 1;
    }
    if (p.metaDescription && (descCounts.get(p.metaDescription.toLowerCase()) || 0) > 1) {
      p.isDuplicateMetaDesc = true;
      p.warningIssues.push('Duplicate meta description detected across multiple pages');
      p.issues.push('Duplicate meta description detected across multiple pages');
      p.warningIssuesCount = p.warningIssues.length;
      p.seoScore = Math.max(0, p.seoScore - 4);
      p.grade = scoreToGrade(p.seoScore);
      dupDescs += 1;
    }
    scoreSum += p.seoScore;
    totalCritical += p.criticalIssuesCount;
    totalWarnings += p.warningIssuesCount;
  }

  if (pageRecords.length > 0) {
    await Actor.pushData(pageRecords);
    try { await Actor.charge({ eventName: 'page-audited', count: pageRecords.length }); } catch {}
  }

  const avgSeoScore = pageRecords.length > 0 ? Math.round(scoreSum / pageRecords.length) : 0;
  const avgResponseTimeMs = pageRecords.length > 0
    ? Math.round(pageRecords.reduce((s, p) => s + (p.responseTimeMs || 0), 0) / pageRecords.length)
    : 0;

  log.info(`Audited ${pageRecords.length} pages | avg SEO score: ${avgSeoScore}/100 (${scoreToGrade(avgSeoScore)}) | critical: ${totalCritical}, warnings: ${totalWarnings}.`);

  await Actor.setValue('SUMMARY', {
    pagesAudited: pageRecords.length,
    avgSeoScore,
    siteGrade: scoreToGrade(avgSeoScore),
    avgResponseTimeMs,
    totalCriticalIssues: totalCritical,
    totalWarningIssues: totalWarnings,
    duplicateTitlePages: dupTitles,
    duplicateMetaDescPages: dupDescs,
    domainHealth,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
