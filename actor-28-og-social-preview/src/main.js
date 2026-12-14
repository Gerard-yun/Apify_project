import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';

function absUrl(href, base) {
  if (!href) return null;
  try { return new URL(href, base).href; } catch { return href; }
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { urls = ['https://stripe.com', 'https://github.com', 'https://apify.com'], proxyConfiguration: proxyInput = { useApifyProxy: true } } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  let proxyConfiguration;
  try { proxyConfiguration = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const list = (Array.isArray(urls) ? urls : []).map((u) => {
    const s = typeof u === 'string' ? u.trim() : (u?.url || '').trim();
    if (!s) return null;
    return /^https?:\/\//i.test(s) ? s : `https://${s}`;
  }).filter(Boolean);

  let count = 0;

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxConcurrency: 15,
    requestHandlerTimeoutSecs: 20,
    maxRequestRetries: 2,
    async requestHandler({ request, $ }) {
      const pageUrl = request.loadedUrl || request.url;
      const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').first().text().trim() || null;
      const ogDescription = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || null;
      const ogImage = absUrl($('meta[property="og:image"]').attr('content'), pageUrl);
      const ogType = $('meta[property="og:type"]').attr('content') || null;
      const ogSiteName = $('meta[property="og:site_name"]').attr('content') || null;
      const twitterCard = $('meta[name="twitter:card"]').attr('content') || null;
      const twitterTitle = $('meta[name="twitter:title"]').attr('content') || null;
      const twitterImage = absUrl($('meta[name="twitter:image"]').attr('content'), pageUrl);
      const twitterSite = $('meta[name="twitter:site"]').attr('content') || null;
      const rawIcon = $('link[rel="apple-touch-icon"]').attr('href') || $('link[rel="icon"]').attr('href') || $('link[rel="shortcut icon"]').attr('href') || '/favicon.ico';
      const favicon = absUrl(rawIcon, pageUrl);
      const canonical = absUrl($('link[rel="canonical"]').attr('href'), pageUrl);
      const themeColor = $('meta[name="theme-color"]').attr('content') || null;
      const rssFeedUrl = absUrl($('link[type="application/rss+xml"], link[type="application/atom+xml"]').first().attr('href'), pageUrl);
      const lang = $('html').attr('lang') || null;

      count += 1;
      await Actor.pushData({
        url: pageUrl,
        ogTitle,
        ogDescription,
        ogImage,
        ogType,
        ogSiteName,
        twitterCard,
        twitterTitle,
        twitterImage,
        twitterSite,
        favicon,
        canonical,
        themeColor,
        rssFeedUrl,
        lang,
        capturedAt: new Date().toISOString(),
      });
      try { await Actor.charge({ eventName: 'preview-extracted', count: 1 }); } catch {}
    },
  });

  await crawler.run(list);
  log.info(`Extracted social preview metadata for ${count} URLs.`);
  await Actor.setValue('SUMMARY', { previewsExtracted: count, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
