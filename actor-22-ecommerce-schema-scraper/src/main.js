import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';

function findProductNode(obj) {
  if (!obj || typeof obj !== 'object') return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const f = findProductNode(item);
      if (f) return f;
    }
    return null;
  }
  const t = obj['@type'];
  if (t === 'Product' || (Array.isArray(t) && t.includes('Product')) || t === 'ProductGroup') return obj;
  if (obj['@graph']) return findProductNode(obj['@graph']);
  return null;
}

function parseNum(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    productUrls = ['https://www.allbirds.com/products/mens-wool-runners'],
    maxConcurrency = 10,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}
  let proxyConfiguration;
  try { proxyConfiguration = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const urls = (Array.isArray(productUrls) ? productUrls : [])
    .map((u) => (typeof u === 'string' ? u.trim() : (u?.url || '').trim()))
    .filter(Boolean);

  let scrapedCount = 0;

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 25)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $ }) {
      const pageUrl = request.loadedUrl || request.url;
      let product = null;
      $('script[type="application/ld+json"]').each((_, el) => {
        if (product) return;
        try {
          const parsed = JSON.parse($(el).html() || '{}');
          const found = findProductNode(parsed);
          if (found) product = found;
        } catch {}
      });

      const offersRaw = product?.offers;
      const offer = Array.isArray(offersRaw) ? offersRaw[0] : (offersRaw?.offers?.[0] || offersRaw || {});
      const agg = product?.aggregateRating ?? {};

      const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').first().text() || null;
      const ogDesc = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || null;
      const ogImg = $('meta[property="og:image"]').attr('content') || null;
      const ogPrice = $('meta[property="product:price:amount"]').attr('content') || $('meta[property="og:price:amount"]').attr('content');
      const ogCurrency = $('meta[property="product:price:currency"]').attr('content') || $('meta[property="og:price:currency"]').attr('content');

      const price = parseNum(offer.price ?? offer.lowPrice ?? ogPrice);
      const currency = offer.priceCurrency || ogCurrency || null;
      const rawAvail = String(offer.availability || '').split('/').pop() || null;
      const brand = typeof product?.brand === 'string' ? product.brand : (product?.brand?.name ?? null);
      const images = product?.image
        ? (Array.isArray(product.image) ? product.image.map((i) => (typeof i === 'string' ? i : i?.url)).filter(Boolean) : [typeof product.image === 'string' ? product.image : product.image?.url].filter(Boolean))
        : (ogImg ? [ogImg] : []);

      scrapedCount += 1;
      await Actor.pushData({
        url: pageUrl,
        name: product?.name || (ogTitle ? ogTitle.trim() : null),
        brand,
        sku: product?.sku || offer.sku || null,
        gtin: product?.gtin13 || product?.gtin || product?.mpn || null,
        price,
        highPrice: parseNum(offer.highPrice),
        currency,
        availability: rawAvail,
        ratingValue: parseNum(agg.ratingValue),
        reviewCount: parseNum(agg.reviewCount ?? agg.ratingCount),
        description: (product?.description || ogDesc || '').toString().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600) || null,
        primaryImage: images[0] ?? null,
        images: images.slice(0, 10),
        hasSchemaProduct: Boolean(product),
        capturedAt: new Date().toISOString(),
      });

      try { await Actor.charge({ eventName: 'product-scraped', count: 1 }); } catch {}
    },
  });

  await crawler.run(urls);
  log.info(`Scraped ${scrapedCount} e-commerce product pages.`);
  await Actor.setValue('SUMMARY', { productsScraped: scrapedCount, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
