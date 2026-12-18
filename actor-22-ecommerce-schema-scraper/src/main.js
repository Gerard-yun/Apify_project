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

function findBreadcrumbs(obj) {
  if (!obj || typeof obj !== 'object') return [];
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const b = findBreadcrumbs(item);
      if (b.length) return b;
    }
    return [];
  }
  if (obj['@type'] === 'BreadcrumbList' && Array.isArray(obj.itemListElement)) {
    return obj.itemListElement.map((x) => x?.name || x?.item?.name).filter(Boolean);
  }
  if (obj['@graph']) return findBreadcrumbs(obj['@graph']);
  return [];
}

function parseNum(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function normalizeStock(rawAvail) {
  const s = String(rawAvail || '').toLowerCase();
  if (/instock|in_stock|limitedavailability|onlineonly/.test(s)) return { inStock: true, stockStatus: 'IN_STOCK' };
  if (/preorder|pre_order|backorder/.test(s)) return { inStock: true, stockStatus: 'PREORDER' };
  if (/outofstock|out_of_stock|soldout|discontinued/.test(s)) return { inStock: false, stockStatus: 'OUT_OF_STOCK' };
  return { inStock: null, stockStatus: 'UNKNOWN' };
}

function detectPlatform(html) {
  if (/cdn\.shopify\.com|Shopify\.theme/i.test(html)) return 'Shopify';
  if (/woocommerce|wc-blocks/i.test(html)) return 'WooCommerce';
  if (/cdn\d+\.bigcommerce\.com|bigcommerce/i.test(html)) return 'BigCommerce';
  if (/mage\/cookies|Magento_/i.test(html)) return 'Magento';
  if (/wixstatic\.com/i.test(html)) return 'Wix Stores';
  if (/squarespace\.com/i.test(html)) return 'Squarespace Commerce';
  return 'Custom / Other';
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    productUrls = ['https://web-scraping.dev/product/1', 'https://web-scraping.dev/product/2'],
    targetMaxPrice = 0,
    onlyInStock = false,
    maxConcurrency = 10,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}
  let proxyConfiguration;
  try { proxyConfiguration = await Actor.createProxyConfiguration(proxyInput); } catch {}

  const urls = (Array.isArray(productUrls) ? productUrls : [])
    .map((u) => (typeof u === 'string' ? u.trim() : (u?.url || '').trim()))
    .filter(Boolean);

  const maxTarget = Math.max(0, Number(targetMaxPrice) || 0);
  const allProducts = [];

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 25)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $, body }) {
      const pageUrl = request.loadedUrl || request.url;
      const html = typeof body === 'string' ? body : (body ? body.toString('utf8') : '');
      const platformDetected = detectPlatform(html);

      let product = null;
      let breadcrumbs = [];
      $('script[type="application/ld+json"]').each((_, el) => {
        try {
          const parsed = JSON.parse($(el).html() || '{}');
          if (!product) {
            const found = findProductNode(parsed);
            if (found) product = found;
          }
          if (breadcrumbs.length === 0) {
            const bc = findBreadcrumbs(parsed);
            if (bc.length > 0) breadcrumbs = bc;
          }
        } catch {}
      });

      // Normalize offers array
      const offersRaw = product?.offers;
      let offersList = [];
      if (Array.isArray(offersRaw)) offersList = offersRaw;
      else if (Array.isArray(offersRaw?.offers)) offersList = offersRaw.offers;
      else if (offersRaw && typeof offersRaw === 'object') offersList = [offersRaw];

      const offer = offersList[0] || {};
      const agg = product?.aggregateRating ?? {};

      // Microdata & OpenGraph fallbacks
      const microPrice = $('[itemprop="price"]').first().attr('content') || $('[itemprop="price"]').first().text();
      const microCurrency = $('[itemprop="priceCurrency"]').first().attr('content') || $('[itemprop="priceCurrency"]').first().text();
      const microAvail = $('[itemprop="availability"]').first().attr('href') || $('[itemprop="availability"]').first().attr('content');

      const ogTitle = $('meta[property="og:title"]').attr('content') || $('h1').first().text() || $('title').first().text() || null;
      const ogDesc = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || null;
      const ogImg = $('meta[property="og:image"]').attr('content') || null;
      const ogPrice = $('meta[property="product:price:amount"]').attr('content') || $('meta[property="og:price:amount"]').attr('content');
      const ogCurrency = $('meta[property="product:price:currency"]').attr('content') || $('meta[property="og:price:currency"]').attr('content');

      const price = parseNum(offer.price ?? offer.lowPrice ?? microPrice ?? ogPrice);
      const highPrice = parseNum(offer.highPrice);
      const compareAtPrice = parseNum(offer.priceSpecification?.price ?? $('del, .compare-at-price, .was-price').first().text());
      const discountPct = compareAtPrice && price && compareAtPrice > price
        ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
        : 0;

      const currency = (offer.priceCurrency || microCurrency || ogCurrency || '').trim() || null;
      const rawAvail = String(offer.availability || microAvail || '').split('/').pop() || null;
      const { inStock, stockStatus } = normalizeStock(rawAvail);
      const condition = offer.itemCondition ? String(offer.itemCondition).split('/').pop() : null;
      const sellerName = typeof offer.seller === 'string' ? offer.seller : (offer.seller?.name ?? null);
      const brand = typeof product?.brand === 'string' ? product.brand : (product?.brand?.name ?? null);

      const images = product?.image
        ? (Array.isArray(product.image)
          ? product.image.map((i) => (typeof i === 'string' ? i : i?.url)).filter(Boolean)
          : [typeof product.image === 'string' ? product.image : product.image?.url].filter(Boolean))
        : (ogImg ? [ogImg] : []);

      const offersSummary = offersList.slice(0, 10).map((o) => ({
        name: o.name || null,
        sku: o.sku || null,
        price: parseNum(o.price ?? o.lowPrice),
        currency: o.priceCurrency || currency,
        availability: String(o.availability || '').split('/').pop() || null,
      }));

      const priceAlertTriggered = Boolean(maxTarget > 0 && price !== null && price <= maxTarget && inStock !== false);
      const alertReason = priceAlertTriggered
        ? `Price (${price} ${currency || ''}) is at or below targetMaxPrice (${maxTarget})`.trim()
        : null;

      let domain = null;
      try { domain = new URL(pageUrl).hostname.replace(/^www\./i, '').toLowerCase(); } catch {}

      const rec = {
        url: pageUrl,
        domain,
        platformDetected,
        name: product?.name || (ogTitle ? ogTitle.trim() : null),
        brand,
        category: product?.category || (breadcrumbs.length > 0 ? breadcrumbs.join(' > ') : null),
        breadcrumbs,
        sku: product?.sku || offer.sku || null,
        gtin: product?.gtin13 || product?.gtin14 || product?.gtin || product?.mpn || null,
        price,
        highPrice,
        compareAtPrice: compareAtPrice && price && compareAtPrice > price ? compareAtPrice : null,
        discountPct,
        isOnSale: discountPct > 0,
        currency,
        inStock,
        stockStatus,
        availability: rawAvail,
        condition,
        sellerName,
        offersCount: offersList.length,
        offersSummary,
        ratingValue: parseNum(agg.ratingValue),
        reviewCount: parseNum(agg.reviewCount ?? agg.ratingCount),
        description: (product?.description || ogDesc || '').toString().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600) || null,
        primaryImage: images[0] ?? null,
        imageCount: images.length,
        images: images.slice(0, 10),
        hasSchemaProduct: Boolean(product),
        priceAlertTriggered,
        alertReason,
        capturedAt: new Date().toISOString(),
      };

      if (!onlyInStock || rec.inStock !== false) {
        allProducts.push(rec);
        await Actor.pushData(rec);
      }
      try { await Actor.charge({ eventName: 'product-scraped', count: 1 }); } catch {}
    },
  });

  await crawler.run(urls);

  const prices = allProducts.map((p) => p.price).filter((n) => n !== null && n > 0);
  const avgPrice = prices.length > 0 ? Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)) : 0;

  log.info(`Scraped ${allProducts.length} e-commerce product pages (avg price: ${avgPrice}).`);
  await Actor.setValue('SUMMARY', {
    productsScraped: allProducts.length,
    avgPrice,
    minPrice: prices.length > 0 ? Math.min(...prices) : 0,
    maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
    inStockCount: allProducts.filter((p) => p.inStock === true).length,
    onSaleCount: allProducts.filter((p) => p.isOnSale).length,
    priceAlertsTriggered: allProducts.filter((p) => p.priceAlertTriggered).length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
