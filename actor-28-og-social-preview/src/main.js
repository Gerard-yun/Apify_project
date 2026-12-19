import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';

function absUrl(href, base) {
  if (!href) return null;
  try { return new URL(href, base).href; } catch { return href; }
}

function scoreToGrade(score) {
  if (score >= 95) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 75) return 'B';
  if (score >= 60) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

async function checkImageUrl(imgUrl) {
  if (!imgUrl) return { ogImageReachable: false, ogImageStatus: 0, ogImageContentType: null, ogImageSizeKb: null };
  try {
    const res = await fetch(imgUrl, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(6000) });
    const ct = res.headers.get('content-type') || null;
    const len = Number(res.headers.get('content-length') || 0);
    return {
      ogImageReachable: res.ok,
      ogImageStatus: res.status,
      ogImageContentType: ct ? ct.split(';')[0].trim() : null,
      ogImageSizeKb: len > 0 ? Number((len / 1024).toFixed(1)) : null,
    };
  } catch {
    return { ogImageReachable: false, ogImageStatus: 0, ogImageContentType: null, ogImageSizeKb: null };
  }
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    urls = ['https://stripe.com', 'https://github.com', 'https://apify.com'],
    verifyOgImage = true,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  let proxyConfiguration;
  try { proxyConfiguration = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const list = (Array.isArray(urls) ? urls : []).map((u) => {
    const s = typeof u === 'string' ? u.trim() : (u?.url || '').trim();
    if (!s) return null;
    return /^https?:\/\//i.test(s) ? s : `https://${s}`;
  }).filter(Boolean);

  const results = [];

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxConcurrency: 15,
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $ }) {
      const pageUrl = request.loadedUrl || request.url;
      let domain = null;
      try { domain = new URL(pageUrl).hostname.replace(/^www\./i, '').toLowerCase(); } catch {}

      const explicitOgTitle = $('meta[property="og:title"]').attr('content')?.trim() || null;
      const explicitOgDesc = $('meta[property="og:description"]').attr('content')?.trim() || null;
      const pageTitle = $('title').first().text().trim() || null;
      const metaDesc = $('meta[name="description"]').attr('content')?.trim() || null;

      const ogTitle = explicitOgTitle || pageTitle;
      const ogDescription = explicitOgDesc || metaDesc;
      const ogImage = absUrl($('meta[property="og:image"]').attr('content') || $('meta[property="og:image:secure_url"]').attr('content'), pageUrl);
      const ogImageWidth = Number($('meta[property="og:image:width"]').attr('content')) || null;
      const ogImageHeight = Number($('meta[property="og:image:height"]').attr('content')) || null;
      const ogType = $('meta[property="og:type"]').attr('content')?.trim() || null;
      const ogSiteName = $('meta[property="og:site_name"]').attr('content')?.trim() || null;
      const ogLocale = $('meta[property="og:locale"]').attr('content')?.trim() || null;

      const twitterCard = $('meta[name="twitter:card"]').attr('content')?.trim() || null;
      const twitterTitle = $('meta[name="twitter:title"]').attr('content')?.trim() || null;
      const twitterDescription = $('meta[name="twitter:description"]').attr('content')?.trim() || null;
      const twitterImage = absUrl($('meta[name="twitter:image"]').attr('content'), pageUrl);
      const twitterSite = $('meta[name="twitter:site"]').attr('content')?.trim() || null;
      const twitterCreator = $('meta[name="twitter:creator"]').attr('content')?.trim() || null;

      const appleTouchIcon = absUrl($('link[rel="apple-touch-icon"]').attr('href'), pageUrl);
      const rawIcon = appleTouchIcon || $('link[rel="icon"]').attr('href') || $('link[rel="shortcut icon"]').attr('href') || '/favicon.ico';
      const favicon = absUrl(rawIcon, pageUrl);
      const canonical = absUrl($('link[rel="canonical"]').attr('href'), pageUrl);
      const manifestUrl = absUrl($('link[rel="manifest"]').attr('href'), pageUrl);
      const themeColor = $('meta[name="theme-color"]').attr('content')?.trim() || null;
      const rssFeedUrl = absUrl($('link[type="application/rss+xml"], link[type="application/atom+xml"]').first().attr('href'), pageUrl);
      const author = $('meta[name="author"]').attr('content')?.trim() || null;
      const publishedTime = $('meta[property="article:published_time"]').attr('content')?.trim() || null;
      const lang = $('html').attr('lang')?.trim() || null;

      const imgCheck = verifyOgImage
        ? await checkImageUrl(ogImage || twitterImage)
        : { ogImageReachable: null, ogImageStatus: null, ogImageContentType: null, ogImageSizeKb: null };

      const missingTags = [];
      let score = 0;
      if (explicitOgTitle) score += 20; else missingTags.push('og:title');
      if (explicitOgDesc) score += 15; else missingTags.push('og:description');
      if (ogImage) score += 20; else missingTags.push('og:image');
      if (imgCheck.ogImageReachable === true) score += 10;
      else if (verifyOgImage && ogImage) missingTags.push(`og:image unreachable (HTTP ${imgCheck.ogImageStatus})`);
      if (twitterCard) score += 15; else missingTags.push('twitter:card');
      if (ogType) score += 5; else missingTags.push('og:type');
      if (ogSiteName) score += 5; else missingTags.push('og:site_name');
      if (canonical) score += 5; else missingTags.push('link[rel=canonical]');
      if (appleTouchIcon) score += 5; else missingTags.push('apple-touch-icon');

      const socialReadinessScore = Math.min(100, score);

      const rec = {
        url: pageUrl,
        domain,
        socialReadinessScore,
        socialGrade: scoreToGrade(socialReadinessScore),
        missingTags,
        ogTitle,
        ogDescription,
        ogImage,
        ogImageWidth,
        ogImageHeight,
        ...imgCheck,
        ogType,
        ogSiteName,
        ogLocale,
        twitterCard,
        twitterTitle,
        twitterDescription,
        twitterImage,
        twitterSite,
        twitterCreator,
        favicon,
        appleTouchIcon,
        canonical,
        manifestUrl,
        themeColor,
        rssFeedUrl,
        author,
        publishedTime,
        lang,
        capturedAt: new Date().toISOString(),
      };

      results.push(rec);
      await Actor.pushData(rec);
      try { await Actor.charge({ eventName: 'preview-extracted', count: 1 }); } catch {}
    },
  });

  await crawler.run(list);
  const avgScore = results.length > 0 ? Math.round(results.reduce((s, r) => s + r.socialReadinessScore, 0) / results.length) : 0;
  log.info(`Extracted social preview metadata for ${results.length} URLs (avg readiness: ${avgScore}/100).`);

  await Actor.setValue('SUMMARY', {
    previewsExtracted: results.length,
    avgSocialReadinessScore: avgScore,
    avgSocialGrade: scoreToGrade(avgScore),
    brokenOgImagesCount: results.filter((r) => r.ogImage && r.ogImageReachable === false).length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
