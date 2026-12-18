import { Actor, log } from 'apify';
import { CheerioCrawler, gotScraping } from 'crawlee';

async function traceRedirectChain(startUrl, proxyConfig, maxHops = 6) {
  const t0 = Date.now();
  const chain = [];
  let currentUrl = startUrl;
  let statusCode = 0;
  let hasRedirectLoop = false;
  let error = null;
  const visited = new Set([startUrl]);

  for (let hop = 0; hop <= maxHops; hop += 1) {
    try {
      const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
      const res = await gotScraping({
        url: currentUrl,
        method: 'GET',
        proxyUrl,
        timeout: { request: 12000 },
        throwHttpErrors: false,
        followRedirect: false,
      });
      statusCode = res.statusCode ?? 0;
      const loc = res.headers?.location;
      if (statusCode >= 300 && statusCode < 400 && loc) {
        const nextUrl = new URL(loc, currentUrl).href;
        chain.push({ hop: hop + 1, statusCode, from: currentUrl, to: nextUrl });
        if (visited.has(nextUrl)) {
          hasRedirectLoop = true;
          currentUrl = nextUrl;
          break;
        }
        visited.add(nextUrl);
        currentUrl = nextUrl;
      } else {
        break;
      }
    } catch (err) {
      error = err.message;
      statusCode = 0;
      break;
    }
  }

  return {
    statusCode,
    finalUrl: error ? null : currentUrl,
    redirectHops: chain.length,
    redirectChain: chain,
    hasRedirectLoop,
    responseTimeMs: Date.now() - t0,
    error,
  };
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    startUrls = ['https://apify.com'],
    maxPagesToScan = 1,
    linkFilter = 'all',
    brokenOnly = false,
    maxLinksToCheck = 30,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}
  let proxyConfig = null;
  try { proxyConfig = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const linkLimit = Math.max(1, Math.min(Number(maxLinksToCheck) || 30, 1000));
  const pageLimit = Math.max(1, Math.min(Number(maxPagesToScan) || 1, 100));
  const filterMode = ['internal', 'external'].includes(linkFilter) ? linkFilter : 'all';

  const starts = (Array.isArray(startUrls) ? startUrls : [])
    .map((u) => (typeof u === 'string' ? u.trim() : (u?.url || '').trim()))
    .filter(Boolean);

  const allowedHosts = new Set(
    starts.map((u) => {
      try { return new URL(u).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return null; }
    }).filter(Boolean)
  );

  const discovered = [];
  const seenTargets = new Set();

  const extractor = new CheerioCrawler({
    proxyConfiguration: proxyConfig ?? undefined,
    maxRequestsPerCrawl: pageLimit,
    maxConcurrency: 5,
    async requestHandler({ request, $, crawler: c }) {
      const pageUrl = request.loadedUrl || request.url;
      const sourceIsHttps = /^https:\/\//i.test(pageUrl);
      const sourceHost = new URL(pageUrl).hostname.replace(/^www\./i, '').toLowerCase();
      const internalSubpages = [];

      $('a[href]').each((_, el) => {
        if (discovered.length >= linkLimit) return;
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
        try {
          const abs = new URL(href, pageUrl);
          if (!['http:', 'https:'].includes(abs.protocol)) return;
          abs.hash = '';
          const targetHost = abs.hostname.replace(/^www\./i, '').toLowerCase();
          const linkType = targetHost === sourceHost ? 'internal' : 'external';
          if (linkType === 'internal' && allowedHosts.has(targetHost)) {
            internalSubpages.push(abs.href);
          }
          if (filterMode !== 'all' && linkType !== filterMode) return;
          if (seenTargets.has(abs.href)) return;
          seenTargets.add(abs.href);

          const rel = ($(el).attr('rel') || '').toLowerCase().trim() || null;
          discovered.push({
            sourcePage: pageUrl,
            targetUrl: abs.href,
            anchorText: $(el).text().replace(/\s+/g, ' ').trim().slice(0, 120) || null,
            linkType,
            rel,
            isNofollow: Boolean(rel && rel.includes('nofollow')),
            hasMixedContentHttp: sourceIsHttps && abs.protocol === 'http:',
          });
        } catch {}
      });

      if (pageLimit > 1 && internalSubpages.length > 0) {
        await c.addRequests(Array.from(new Set(internalSubpages)).slice(0, 30));
      }
    },
  });

  await extractor.run(starts);

  const results = [];
  let brokenCount = 0;
  let redirectedCount = 0;
  let multiHopCount = 0;
  let temp302Count = 0;
  let mixedHttpCount = 0;

  // Check discovered links in parallel batches of 10
  for (let i = 0; i < discovered.length; i += 10) {
    const batch = discovered.slice(i, i + 10);
    const checked = await Promise.all(
      batch.map(async (item) => {
        const trace = await traceRedirectChain(item.targetUrl, proxyConfig, 6);
        const isBroken = trace.statusCode >= 400 || trace.statusCode === 0 || trace.hasRedirectLoop;
        const isRedirected = trace.redirectHops > 0;
        const hasTemp302 = trace.redirectChain.some((h) => h.statusCode === 302 || h.statusCode === 307);

        let severity = 'OK';
        if (isBroken) severity = 'CRITICAL_BROKEN';
        else if (trace.redirectHops >= 2) severity = 'WARNING_REDIRECT_CHAIN';
        else if (hasTemp302) severity = 'WARNING_TEMP_302';
        else if (item.hasMixedContentHttp) severity = 'WARNING_MIXED_HTTP';
        else if (isRedirected) severity = 'INFO_REDIRECT_301';

        return {
          ...item,
          severity,
          statusCode: trace.statusCode,
          isBroken,
          isRedirected,
          redirectHops: trace.redirectHops,
          hasRedirectLoop: trace.hasRedirectLoop,
          finalUrl: trace.finalUrl,
          redirectChain: trace.redirectChain,
          responseTimeMs: trace.responseTimeMs,
          error: trace.error,
          checkedAt: new Date().toISOString(),
        };
      })
    );

    for (const r of checked) {
      if (r.isBroken) brokenCount += 1;
      if (r.isRedirected) redirectedCount += 1;
      if (r.redirectHops >= 2) multiHopCount += 1;
      if (r.severity === 'WARNING_TEMP_302') temp302Count += 1;
      if (r.hasMixedContentHttp) mixedHttpCount += 1;
      if (!brokenOnly || r.isBroken || r.isRedirected || r.hasMixedContentHttp) results.push(r);
    }
  }

  const linkHealthScore = discovered.length > 0
    ? Math.max(0, Math.round(100 - ((brokenCount * 10 + multiHopCount * 4 + temp302Count * 2) / discovered.length) * 10))
    : 100;

  log.info(`Checked ${discovered.length} links | broken: ${brokenCount} | redirected: ${redirectedCount} | multi-hop: ${multiHopCount} | health: ${linkHealthScore}/100`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'link-checked', count: discovered.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', {
    totalChecked: discovered.length,
    linkHealthScore,
    brokenCount,
    redirectedCount,
    multiHopRedirectChains: multiHopCount,
    temporary302Redirects: temp302Count,
    mixedContentHttpLinks: mixedHttpCount,
    outputCount: results.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
