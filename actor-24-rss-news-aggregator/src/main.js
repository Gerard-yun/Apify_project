import crypto from 'node:crypto';
import { Actor, log } from 'apify';
import { gotScraping } from 'crawlee';

function cleanXmlText(str) {
  if (!str) return null;
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? cleanXmlText(m[1]) : null;
}

function extractThumbnail(block) {
  const mediaThumb = block.match(/<media:(?:thumbnail|content)[^>]+url=["']([^"']+)["']/i);
  if (mediaThumb) return mediaThumb[1];
  const enclosure = block.match(/<enclosure[^>]+type=["']image\/[^"']+["'][^>]+url=["']([^"']+)["']/i)
    || block.match(/<enclosure[^>]+url=["']([^"']+\.(?:jpg|jpeg|png|webp))["']/i);
  if (enclosure) return enclosure[1];
  const img = block.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  if (img) return img[1];
  return null;
}

function discoverFeedUrlFromHtml(html, baseUrl) {
  const m = html.match(/<link[^>]+rel=["'][^"']*alternate[^"']*["'][^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]+href=["']([^"']+)["']/i)
    || html.match(/<link[^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]+href=["']([^"']+)["']/i);
  if (!m) return null;
  try { return new URL(m[1], baseUrl).href; } catch { return null; }
}

function parseFeed(xml, feedUrl) {
  const isAtom = /<feed[\s>]/i.test(xml) && !/<rss[\s>]/i.test(xml);
  const feedTitle = getTag(xml.split(/<(?:item|entry)[\s>]/i)[0] || '', 'title') || feedUrl;
  const blocks = xml.match(isAtom ? /<entry\b[^>]*>[\s\S]*?<\/entry>/gi : /<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];

  return blocks.map((b) => {
    let link = getTag(b, 'link');
    if (!link) {
      const m = b.match(/<link[^>]+href=["']([^"']+)["']/i);
      if (m) link = m[1];
    }
    const pubRaw = getTag(b, 'pubDate') || getTag(b, 'published') || getTag(b, 'updated') || getTag(b, 'dc:date');
    const pubMs = pubRaw ? Date.parse(pubRaw) : NaN;
    const pubDate = !Number.isNaN(pubMs) ? new Date(pubMs).toISOString() : null;
    const hoursAgo = !Number.isNaN(pubMs) ? Number(Math.max(0, (Date.now() - pubMs) / 3600000).toFixed(1)) : null;

    const catMatches = b.match(/<category[^>]*>[\s\S]*?<\/category>/gi) || [];
    const categories = catMatches.map((c) => cleanXmlText(c)).filter(Boolean).slice(0, 10);

    const title = getTag(b, 'title');
    const summary = (getTag(b, 'description') || getTag(b, 'summary') || getTag(b, 'content:encoded') || '').slice(0, 1000) || null;
    const wordCount = summary ? summary.split(/\s+/).filter(Boolean).length : 0;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
    const thumbnailUrl = extractThumbnail(b);

    let sourceDomain = null;
    try { sourceDomain = new URL(link || feedUrl).hostname.replace(/^www\./i, '').toLowerCase(); } catch {}

    const contentHash = crypto.createHash('sha256').update(`${link || ''}|${title || ''}`).digest('hex').slice(0, 16);

    return {
      feedTitle,
      feedUrl,
      sourceDomain,
      title,
      link,
      author: getTag(b, 'dc:creator') || getTag(b, 'author') || null,
      publishedAt: pubDate,
      hoursAgo,
      summary,
      wordCount,
      readingTimeMinutes,
      thumbnailUrl,
      categories,
      matchedKeywords: [],
      contentHash,
    };
  }).filter((a) => a.title || a.link);
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    feedUrls = ['https://hnrss.org/frontpage', 'https://techcrunch.com/feed/'],
    keywords = [],
    excludeKeywords = [],
    publishedWithinHours = 0,
    generateMarkdownDigest = true,
    maxArticles = 50,
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxArticles) || 50, 1000));
  const kwList = (Array.isArray(keywords) ? keywords : []).map((k) => String(k || '').trim().toLowerCase()).filter(Boolean);
  const exList = (Array.isArray(excludeKeywords) ? excludeKeywords : []).map((k) => String(k || '').trim().toLowerCase()).filter(Boolean);
  const cutoffMs = Number(publishedWithinHours) > 0 ? Date.now() - Number(publishedWithinHours) * 3600 * 1000 : 0;

  const cleanFeeds = (Array.isArray(feedUrls) ? feedUrls : [])
    .map((u) => String(u || '').trim())
    .filter(Boolean)
    .map((u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`));

  // Fetch all feeds in parallel batches of 10 with auto-discovery fallback
  const fetchedBatches = [];
  for (let i = 0; i < cleanFeeds.length; i += 10) {
    const batch = cleanFeeds.slice(i, i + 10);
    const out = await Promise.all(
      batch.map(async (url) => {
        try {
          let res = await gotScraping({ url, timeout: { request: 15000 }, throwHttpErrors: false });
          if (res.statusCode !== 200 || !res.body) return [];
          let body = String(res.body);
          let actualFeedUrl = url;

          // Auto-discover RSS/Atom feed if user passed a regular HTML webpage
          if (!/<rss[\s>]|<feed[\s>]|<rdf:RDF/i.test(body) && /<html/i.test(body)) {
            const discovered = discoverFeedUrlFromHtml(body, url);
            if (discovered) {
              const res2 = await gotScraping({ url: discovered, timeout: { request: 15000 }, throwHttpErrors: false });
              if (res2.statusCode === 200 && res2.body) {
                body = String(res2.body);
                actualFeedUrl = discovered;
              }
            }
          }
          return parseFeed(body, actualFeedUrl);
        } catch (err) {
          log.warning(`Feed fetch failed for ${url}`, { message: err.message });
          return [];
        }
      })
    );
    fetchedBatches.push(...out);
  }

  const all = [];
  const seen = new Set();

  for (const items of fetchedBatches) {
    for (const item of items) {
      const key = (item.link || item.title || '').toLowerCase();
      if (!key || seen.has(key)) continue;
      if (cutoffMs && item.publishedAt && Date.parse(item.publishedAt) < cutoffMs) continue;

      const hay = `${item.title || ''} ${item.summary || ''} ${item.categories.join(' ')}`.toLowerCase();
      if (exList.length > 0 && exList.some((ex) => hay.includes(ex))) continue;
      if (kwList.length > 0) {
        const matched = kwList.filter((k) => hay.includes(k));
        if (matched.length === 0) continue;
        item.matchedKeywords = matched;
      }

      seen.add(key);
      all.push(item);
    }
  }

  all.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
  const output = all.slice(0, limit);

  log.info(`Aggregated ${output.length} articles from ${cleanFeeds.length} feeds.`);
  if (output.length > 0) {
    await Actor.pushData(output);
    try { await Actor.charge({ eventName: 'article-extracted', count: output.length }); } catch {}
  }

  if (generateMarkdownDigest && output.length > 0) {
    const lines = [
      `# News & RSS Digest (${output.length} articles)`,
      `Generated: ${new Date().toISOString()}`,
      '',
      ...output.map((a, idx) => `${idx + 1}. **[${a.title}](${a.link})** — *${a.feedTitle}*${a.publishedAt ? ` (${a.publishedAt.slice(0, 10)})` : ''}\n   ${(a.summary || '').slice(0, 220)}`),
    ];
    await Actor.setValue('DIGEST_MARKDOWN', lines.join('\n'), { contentType: 'text/markdown; charset=utf-8' });
  }

  await Actor.setValue('SUMMARY', {
    feedsRequested: cleanFeeds.length,
    articlesExtracted: output.length,
    digestGenerated: generateMarkdownDigest && output.length > 0,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
