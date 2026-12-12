import { Actor, log } from 'apify';
import { gotScraping } from 'crawlee';

function cleanXmlText(str) {
  if (!str) return null;
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function getTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? cleanXmlText(m[1]) : null;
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
    const pubDate = pubRaw && !Number.isNaN(Date.parse(pubRaw)) ? new Date(pubRaw).toISOString() : null;
    const catMatches = b.match(/<category[^>]*>[\s\S]*?<\/category>/gi) || [];
    const categories = catMatches.map((c) => cleanXmlText(c)).filter(Boolean).slice(0, 10);

    return {
      feedTitle,
      feedUrl,
      title: getTag(b, 'title'),
      link,
      author: getTag(b, 'dc:creator') || getTag(b, 'author') || null,
      publishedAt: pubDate,
      summary: (getTag(b, 'description') || getTag(b, 'summary') || getTag(b, 'content:encoded') || '').slice(0, 800) || null,
      categories,
    };
  }).filter((a) => a.title || a.link);
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    feedUrls = ['https://hnrss.org/frontpage', 'https://techcrunch.com/feed/'],
    keywords = [],
    publishedWithinHours = 0,
    maxArticles = 50,
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxArticles) || 50, 1000));
  const kwList = (Array.isArray(keywords) ? keywords : []).map((k) => String(k || '').trim().toLowerCase()).filter(Boolean);
  const cutoffMs = Number(publishedWithinHours) > 0 ? Date.now() - Number(publishedWithinHours) * 3600 * 1000 : 0;

  const all = [];
  const seen = new Set();

  for (const url of (Array.isArray(feedUrls) ? feedUrls : [])) {
    const cleanUrl = String(url || '').trim();
    if (!cleanUrl) continue;
    try {
      const res = await gotScraping({ url: cleanUrl, timeout: { request: 15000 }, throwHttpErrors: false });
      if (res.statusCode !== 200 || !res.body) continue;
      const items = parseFeed(String(res.body), cleanUrl);
      for (const item of items) {
        const key = (item.link || item.title || '').toLowerCase();
        if (!key || seen.has(key)) continue;
        if (cutoffMs && item.publishedAt && Date.parse(item.publishedAt) < cutoffMs) continue;
        if (kwList.length > 0) {
          const hay = `${item.title || ''} ${item.summary || ''}`.toLowerCase();
          if (!kwList.some((k) => hay.includes(k))) continue;
        }
        seen.add(key);
        all.push(item);
      }
    } catch (err) {
      log.warning(`Feed fetch failed for ${cleanUrl}`, { message: err.message });
    }
  }

  all.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
  const output = all.slice(0, limit);

  log.info(`Aggregated ${output.length} articles from ${feedUrls.length} feeds.`);
  if (output.length > 0) {
    await Actor.pushData(output);
    try { await Actor.charge({ eventName: 'article-extracted', count: output.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', {
    feedsRequested: feedUrls.length,
    articlesExtracted: output.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
