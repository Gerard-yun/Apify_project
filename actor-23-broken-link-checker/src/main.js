import { Actor, log } from 'apify';
import { CheerioCrawler, gotScraping } from 'crawlee';

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    startUrls = ['https://apify.com'],
    brokenOnly = false,
    maxLinksToCheck = 30,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}
  let proxyConfig = null;
  try { proxyConfig = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const limit = Math.max(1, Math.min(Number(maxLinksToCheck) || 30, 1000));
  const starts = (Array.isArray(startUrls) ? startUrls : [])
    .map((u) => (typeof u === 'string' ? u.trim() : (u?.url || '').trim()))
    .filter(Boolean);

  const discovered = [];
  const seenTargets = new Set();

  const extractor = new CheerioCrawler({
    proxyConfiguration: proxyConfig ?? undefined,
    maxRequestsPerCrawl: starts.length,
    async requestHandler({ request, $ }) {
      const pageUrl = request.loadedUrl || request.url;
      const sourceHost = new URL(pageUrl).hostname.replace(/^www\./i, '').toLowerCase();
      $('a[href]').each((_, el) => {
        if (discovered.length >= limit) return;
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
        try {
          const abs = new URL(href, pageUrl);
          if (!['http:', 'https:'].includes(abs.protocol)) return;
          abs.hash = '';
          if (seenTargets.has(abs.href)) return;
          seenTargets.add(abs.href);
          const targetHost = abs.hostname.replace(/^www\./i, '').toLowerCase();
          discovered.push({
            sourcePage: pageUrl,
            targetUrl: abs.href,
            anchorText: $(el).text().replace(/\s+/g, ' ').trim().slice(0, 120) || null,
            linkType: targetHost === sourceHost ? 'internal' : 'external',
          });
        } catch {}
      });
    },
  });

  await extractor.run(starts);

  const results = [];
  let brokenCount = 0;
  let redirectedCount = 0;

  // Check discovered links in batches of 10
  for (let i = 0; i < discovered.length; i += 10) {
    const batch = discovered.slice(i, i + 10);
    const checked = await Promise.all(
      batch.map(async (item) => {
        const t0 = Date.now();
        try {
          const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
          const res = await gotScraping({
            url: item.targetUrl,
            method: 'GET',
            proxyUrl,
            timeout: { request: 12000 },
            throwHttpErrors: false,
            followRedirect: true,
          });
          const elapsed = Date.now() - t0;
          const status = res.statusCode ?? 0;
          const finalUrl = res.url || item.targetUrl;
          const isBroken = status >= 400 || status === 0;
          const isRedirected = finalUrl.replace(/\/$/, '') !== item.targetUrl.replace(/\/$/, '');
          return { ...item, statusCode: status, isBroken, isRedirected, finalUrl, responseTimeMs: elapsed, error: null };
        } catch (err) {
          return { ...item, statusCode: 0, isBroken: true, isRedirected: false, finalUrl: null, responseTimeMs: Date.now() - t0, error: err.message };
        }
      })
    );

    for (const r of checked) {
      if (r.isBroken) brokenCount += 1;
      if (r.isRedirected) redirectedCount += 1;
      if (!brokenOnly || r.isBroken || r.isRedirected) results.push(r);
    }
  }

  log.info(`Checked ${discovered.length} links | broken: ${brokenCount} | redirected: ${redirectedCount}`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'link-checked', count: discovered.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', {
    totalChecked: discovered.length,
    brokenCount,
    redirectedCount,
    outputCount: results.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
