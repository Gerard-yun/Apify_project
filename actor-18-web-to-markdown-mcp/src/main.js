import crypto from 'node:crypto';
import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';
import TurndownService from 'turndown';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

turndown.remove(['script', 'style', 'noscript', 'iframe', 'svg', 'canvas']);

function estimateTokens(text) {
  if (!text) return 0;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.ceil(words * 1.33);
}

function chunkMarkdownForRag(markdown, pageUrl, pageTitle, targetTokens = 500, overlapTokens = 50) {
  if (!markdown || !markdown.trim()) return [];
  const maxWords = Math.max(80, Math.floor(targetTokens / 1.33));
  const overlapWords = Math.max(0, Math.min(Math.floor(overlapTokens / 1.33), Math.floor(maxWords / 3)));

  const blocks = markdown.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const chunks = [];
  let currentHeading = pageTitle || '';
  let buffer = [];
  let bufferWords = 0;

  const flush = () => {
    if (buffer.length === 0) return;
    const text = buffer.join('\n\n').trim();
    if (!text) return;
    chunks.push({
      chunkIndex: chunks.length,
      url: pageUrl,
      headingContext: currentHeading || null,
      estimatedTokens: estimateTokens(text),
      text,
    });
    if (overlapWords > 0) {
      const words = text.split(/\s+/);
      const tail = words.slice(-overlapWords).join(' ');
      buffer = tail ? [tail] : [];
      bufferWords = tail ? tail.split(/\s+/).length : 0;
    } else {
      buffer = [];
      bufferWords = 0;
    }
  };

  for (const block of blocks) {
    const hMatch = block.match(/^#{1,3}\s+(.+)$/);
    if (hMatch) {
      if (bufferWords >= Math.floor(maxWords * 0.45)) flush();
      currentHeading = hMatch[1].trim();
    }
    const bw = block.split(/\s+/).filter(Boolean).length;
    if (bufferWords + bw > maxWords && buffer.length > 0) {
      flush();
    }
    buffer.push(block);
    bufferWords += bw;
  }
  flush();

  return chunks;
}

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    startUrls = ['https://docs.apify.com/platform/actors'],
    crawlSubpages = true,
    includePathPrefix = '',
    excludePathPatterns = ['/login', '/signup', '/cart', '/checkout'],
    contentSelector = '',
    enableRagChunking = true,
    chunkSizeTokens = 500,
    chunkOverlapTokens = 50,
    generateLlmsTxt = true,
    maxPages = 10,
    maxConcurrency = 10,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const limit = Math.max(1, Math.min(Number(maxPages) || 10, 500));
  const prefix = String(includePathPrefix || '').trim();
  const excludes = (Array.isArray(excludePathPatterns) ? excludePathPatterns : [])
    .map((p) => String(p || '').trim().toLowerCase())
    .filter(Boolean);
  const customSelector = String(contentSelector || '').trim();
  const safeChunkSize = Math.max(100, Math.min(Number(chunkSizeTokens) || 500, 4000));
  const safeOverlap = Math.max(0, Math.min(Number(chunkOverlapTokens) || 50, Math.floor(safeChunkSize / 3)));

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
  let totalChunks = 0;
  const llmsIndexLines = ['# llms.txt — Extracted Knowledge Index', ''];
  const llmsFullParts = [];

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxRequestsPerCrawl: limit,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 25)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $, response, crawler: c }) {
      const pageUrl = request.loadedUrl || request.url;
      const title = ($('title').first().text() || '').trim() || null;
      const description = (
        $('meta[name="description"]').attr('content') ||
        $('meta[property="og:description"]').attr('content') || ''
      ).trim() || null;
      const canonicalUrl = $('link[rel="canonical"]').attr('href') || null;
      const lang = $('html').attr('lang') || null;
      const author = ($('meta[name="author"]').attr('content') || $('meta[property="article:author"]').attr('content') || '').trim() || null;
      const publishedTime = ($('meta[property="article:published_time"]').attr('content') || $('time[datetime]').first().attr('datetime') || '').trim() || null;

      // Collect internal & external links before stripping nav
      const internalLinks = [];
      const externalLinks = new Set();
      $('a[href]').each((_, el) => {
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) return;
        try {
          const abs = new URL(href, pageUrl);
          if (!['http:', 'https:'].includes(abs.protocol)) return;
          abs.hash = '';
          const pathLower = abs.pathname.toLowerCase();
          if (allowedHosts.has(abs.hostname.toLowerCase())) {
            const isExcluded = excludes.some((ex) => pathLower.includes(ex));
            if (!isExcluded && (!prefix || abs.pathname.startsWith(prefix))) {
              internalLinks.push(abs.href);
            }
          } else {
            externalLinks.add(abs.href);
          }
        } catch {}
      });

      // Remove boilerplate noise
      $('script, style, noscript, iframe, nav, footer, header, aside, .cookie-banner, #cookie-banner, [role="navigation"], [role="banner"], [role="contentinfo"]').remove();

      let mainEl;
      if (customSelector && $(customSelector).first().length) {
        mainEl = $(customSelector).first();
      } else if ($('main').first().length) {
        mainEl = $('main').first();
      } else if ($('article').first().length) {
        mainEl = $('article').first();
      } else {
        mainEl = $('body');
      }

      const headings = [];
      mainEl.find('h1, h2, h3').each((_, el) => {
        const txt = $(el).text().replace(/\s+/g, ' ').trim();
        if (txt) headings.push({ level: el.tagName.toLowerCase(), text: txt });
      });

      const codeBlocksCount = mainEl.find('pre, pre code').length;
      const tablesCount = mainEl.find('table').length;

      const rawHtml = mainEl.html() || '';
      const markdown = turndown.turndown(rawHtml).replace(/\n{3,}/g, '\n\n').trim();
      const words = markdown ? markdown.split(/\s+/).filter(Boolean).length : 0;
      const estTokens = estimateTokens(markdown);
      const contentHash = crypto.createHash('sha256').update(markdown).digest('hex').slice(0, 16);

      const chunks = enableRagChunking
        ? chunkMarkdownForRag(markdown, pageUrl, title, safeChunkSize, safeOverlap)
        : [];

      convertedCount += 1;
      totalTokens += estTokens;
      totalChunks += chunks.length;

      if (generateLlmsTxt) {
        llmsIndexLines.push(`- [${title || pageUrl}](${pageUrl}): ${description || 'No description'} (~${estTokens} tokens)`);
        if (llmsFullParts.length < 100) {
          llmsFullParts.push(`---\n# ${title || pageUrl}\nSource: ${pageUrl}\n\n${markdown.slice(0, 25000)}`);
        }
      }

      await Actor.pushData({
        url: pageUrl,
        title,
        description,
        canonicalUrl,
        lang,
        author,
        publishedTime,
        statusCode: response?.statusCode ?? 200,
        contentHash,
        wordCount: words,
        estimatedTokens: estTokens,
        headingsCount: headings.length,
        headings: headings.slice(0, 30),
        codeBlocksCount,
        tablesCount,
        internalLinksCount: new Set(internalLinks).size,
        externalLinksCount: externalLinks.size,
        externalLinks: Array.from(externalLinks).slice(0, 20),
        chunksCount: chunks.length,
        chunks: chunks.slice(0, 60),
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
  log.info(`Converted ${convertedCount} pages (~${totalTokens} tokens, ${totalChunks} RAG chunks) to clean Markdown.`);

  if (generateLlmsTxt && convertedCount > 0) {
    await Actor.setValue('LLMS_TXT', llmsIndexLines.join('\n'), { contentType: 'text/plain; charset=utf-8' });
    await Actor.setValue('LLMS_FULL_TXT', llmsFullParts.join('\n\n'), { contentType: 'text/plain; charset=utf-8' });
  }

  await Actor.setValue('SUMMARY', {
    pagesConverted: convertedCount,
    totalEstimatedTokens: totalTokens,
    totalRagChunks: totalChunks,
    llmsTxtGenerated: generateLlmsTxt && convertedCount > 0,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
