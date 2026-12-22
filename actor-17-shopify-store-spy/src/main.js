import { Actor, log } from 'apify';
import { gotScraping } from 'crawlee';
import { extractStoreProfile, normalizeShopifyProduct, normalizeStoreUrl } from './shopify.js';

async function fetchJsonWithRetry(url, proxyConfig, maxRetries = 2) {
  let lastStatus = null;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
    try {
      const res = await gotScraping({
        url,
        proxyUrl,
        responseType: 'json',
        timeout: { request: 20000 },
        throwHttpErrors: false,
      });
      lastStatus = res.statusCode;
      if (res.statusCode === 200 && res.body) {
        return { ok: true, statusCode: 200, body: res.body };
      }
      if (res.statusCode === 404) {
        return { ok: false, statusCode: 404, body: null };
      }
    } catch (err) {
      log.debug(`Attempt ${attempt + 1} failed for ${url}: ${err.message}`);
    }
  }
  return { ok: false, statusCode: lastStatus, body: null };
}

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    storeUrls = ['colourpop.com'],
    sortByBestsellers = true,
    collectionHandle = '',
    maxProductsPerStore = 50,
    detectStoreApps = true,
    fetchStoreCollections = true,
    onlyInStock = false,
    onlyDiscounted = false,
    minPrice = 0,
    maxPrice = 0,
    maxDaysSincePublished = 0,
    searchKeyword = '',
    proxyConfiguration: proxyInput = { useApifyProxy: true, apifyProxyGroups: ['RESIDENTIAL'] },
  } = input;

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start skipped', { message: err.message });
  }

  let proxyConfig = null;
  try {
    proxyConfig = await Actor.createProxyConfiguration(proxyInput);
  } catch (err) {
    log.warning('Proxy config unavailable, using direct HTTP', { message: err.message });
  }

  const limitPerStore = Math.max(1, Math.min(Number(maxProductsPerStore) || 50, 50000));
  const minP = Math.max(0, Number(minPrice) || 0);
  const maxP = Math.max(0, Number(maxPrice) || 0);
  const maxDays = Math.max(0, Number(maxDaysSincePublished) || 0);
  const kw = String(searchKeyword || '').trim().toLowerCase();

  const stores = (Array.isArray(storeUrls) ? storeUrls : [])
    .map(normalizeStoreUrl)
    .filter(Boolean);

  const allProducts = [];
  const storeSummaries = [];

  for (const store of stores) {
    let storeProfile = {
      storeDomain: store.domain,
      storeTitle: null,
      shopifyTheme: null,
      currency: null,
      country: null,
      detectedAppsCount: 0,
      detectedApps: [],
      appsByCategory: {},
      socials: {},
      contactEmails: [],
    };

    if (detectStoreApps) {
      try {
        const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
        const homeRes = await gotScraping({
          url: store.origin,
          proxyUrl,
          timeout: { request: 15000 },
          throwHttpErrors: false,
        });
        if (homeRes.statusCode === 200 && homeRes.body) {
          storeProfile = extractStoreProfile(homeRes.body, store.domain);
        }
      } catch (err) {
        log.debug(`Homepage profile scan skipped for ${store.domain}`, { message: err.message });
      }
    }

    let collections = [];
    if (fetchStoreCollections) {
      const colRes = await fetchJsonWithRetry(`${store.origin}/collections.json?limit=50`, proxyConfig, 1);
      if (colRes.ok && Array.isArray(colRes.body?.collections)) {
        collections = colRes.body.collections.map((c) => ({
          handle: c.handle,
          title: c.title,
          productsCount: c.products_count ?? null,
          updatedAt: c.updated_at ?? null,
        }));
      }
    }

    const storeProducts = [];
    const colHandle = String(collectionHandle || '').trim();
    const useCollection = Boolean(colHandle) || Boolean(sortByBestsellers);
    let fallbackToRoot = false;
    let rawRank = 0;

    for (let page = 1; page <= 200 && storeProducts.length < limitPerStore; page += 1) {
      const pageSize = Math.min(250, Math.max(50, limitPerStore - storeProducts.length));
      let url;
      if (useCollection && !fallbackToRoot) {
        const handle = colHandle || 'all';
        const sortQ = sortByBestsellers ? '&sort_by=best-selling' : '';
        url = `${store.origin}/collections/${encodeURIComponent(handle)}/products.json?limit=${pageSize}&page=${page}${sortQ}`;
      } else {
        url = `${store.origin}/products.json?limit=${pageSize}&page=${page}`;
      }

      const res = await fetchJsonWithRetry(url, proxyConfig, 2);

      if (!res.ok || !Array.isArray(res.body?.products)) {
        if (useCollection && !fallbackToRoot && page === 1) {
          fallbackToRoot = true;
          page = 0;
          continue;
        }
        log.warning(`Store ${store.domain} returned HTTP ${res.statusCode} on ${url}`);
        break;
      }

      const items = res.body.products;
      if (items.length === 0) break;

      for (const p of items) {
        rawRank += 1;
        const normalized = normalizeShopifyProduct(p, store.domain, store.origin, rawRank, storeProfile);

        // Apply optional product-research filters
        if (onlyInStock && !normalized.inStock) continue;
        if (onlyDiscounted && !normalized.isOnSale) continue;
        if (minP > 0 && normalized.price < minP) continue;
        if (maxP > 0 && normalized.price > maxP) continue;
        if (maxDays > 0 && (normalized.daysSincePublished === null || normalized.daysSincePublished > maxDays)) continue;
        if (kw) {
          const hay = `${normalized.title || ''} ${normalized.productType || ''} ${normalized.vendor || ''} ${normalized.tags.join(' ')}`.toLowerCase();
          if (!hay.includes(kw)) continue;
        }

        storeProducts.push(normalized);
        if (storeProducts.length >= limitPerStore) break;
      }
    }

    allProducts.push(...storeProducts);

    const prices = storeProducts.map((p) => p.price).filter((n) => n > 0);
    const avgPrice = prices.length > 0 ? Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)) : 0;
    const onSaleCount = storeProducts.filter((p) => p.isOnSale).length;
    const inStockCount = storeProducts.filter((p) => p.inStock).length;

    storeSummaries.push({
      ...storeProfile,
      productsExtracted: storeProducts.length,
      avgPrice,
      minPrice: prices.length > 0 ? Math.min(...prices) : 0,
      maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
      onSalePct: storeProducts.length > 0 ? Math.round((onSaleCount / storeProducts.length) * 100) : 0,
      inStockPct: storeProducts.length > 0 ? Math.round((inStockCount / storeProducts.length) * 100) : 0,
      collectionsCount: collections.length,
      topCollections: collections.slice(0, 15),
    });

    log.info(`Store ${store.domain}: extracted ${storeProducts.length} products, ${storeProfile.detectedAppsCount} apps, ${collections.length} collections.`);
  }

  if (allProducts.length > 0) {
    await Actor.pushData(allProducts);
    try {
      await Actor.charge({ eventName: 'product-extracted', count: allProducts.length });
    } catch (err) {
      log.debug('PPE product-extracted skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    storesProcessed: stores.length,
    totalProductsExtracted: allProducts.length,
    stores: storeSummaries,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
