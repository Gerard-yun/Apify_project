import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';
import TurndownService from 'turndown';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

turndown.remove(['script', 'style', 'noscript', 'iframe', 'svg', 'canvas']);

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    startUrls = ['https://docs.apify.com/platform/actors'],
    crawlSubpages = true,
    includePathPrefix = '',
    maxPages = 10,
    maxConcurrency = 10,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const limit = Math.max(1, Math.min(Number(maxPages) || 10, 500));
  const prefix = String(includePathPrefix || '').trim();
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

  let convertedCount = 0;
  let totalTokens = 0;

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxRequestsPerCrawl: limit,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 25)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $, response, crawler: c }) {
      const pageUrl = request.loadedUrl || request.url;
      const title = ($('title').first().text() || '').trim() || null;
      const description = ($('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '').trim() || null;
      const canonicalUrl = $('link[rel="canonical"]').attr('href') || null;
      const lang = $('html').attr('lang') || null;

      // Collect internal links before stripping nav
      const internalLinks = [];
      if (crawlSubpages) {
        $('a[href]').each((_, el) => {
          const href = ($(el).attr('href') || '').trim();
          if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;
          try {
            const abs = new URL(href, pageUrl);
            if (!['http:', 'https:'].includes(abs.protocol)) return;
            abs.hash = '';
            if (allowedHosts.has(abs.hostname.toLowerCase())) {
              if (!prefix || abs.pathname.startsWith(prefix)) {
                internalLinks.push(abs.href);
              }
            }
          } catch {}
        });
      }

      // Remove boilerplate noise
      $('script, style, noscript, iframe, nav, footer, header, aside, .cookie-banner, #cookie-banner, [role="navigation"], [role="banner"]').remove();

      const mainEl = $('main').first().length
        ? $('main').first()
        : ($('article').first().length ? $('article').first() : $('body'));

      const headings = [];
      mainEl.find('h1, h2, h3').each((_, el) => {
        const txt = $(el).text().replace(/\s+/g, ' ').trim();
        if (txt) headings.push({ level: el.tagName.toLowerCase(), text: txt });
      });

      const rawHtml = mainEl.html() || '';
      const markdown = turndown.turndown(rawHtml).replace(/\n{3,}/g, '\n\n').trim();
      const words = markdown ? markdown.split(/\s+/).filter(Boolean).length : 0;
      const estTokens = Math.ceil(words * 1.33);

      convertedCount += 1;
      totalTokens += estTokens;

      await Actor.pushData({
        url: pageUrl,
        title,
        description,
        canonicalUrl,
        lang,
        statusCode: response?.statusCode ?? 200,
        wordCount: words,
        estimatedTokens: estTokens,
        headingsCount: headings.length,
        headings: headings.slice(0, 30),
        markdown: markdown.slice(0, 100000),
        capturedAt: new Date().toISOString(),
      });

      try { await Actor.charge({ eventName: 'page-converted', count: 1 }); } catch {}

      if (crawlSubpages && internalLinks.length > 0) {
        await c.addRequests(Array.from(new Set(internalLinks)).slice(0, 50));
      }
    },
  });

  await crawler.run(normalizedStarts);
  log.info(`Converted ${convertedCount} pages (~${totalTokens} tokens) to clean Markdown.`);

  await Actor.setValue('SUMMARY', {
    pagesConverted: convertedCount,
    totalEstimatedTokens: totalTokens,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
