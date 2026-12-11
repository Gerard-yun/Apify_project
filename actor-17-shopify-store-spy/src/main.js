import { Actor, log } from 'apify';
import { gotScraping } from 'crawlee';
import { detectApps, normalizeShopifyProduct, normalizeStoreUrl } from './shopify.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    storeUrls = ['allbirds.com'],
    sortByBestsellers = true,
    collectionHandle = '',
    maxProductsPerStore = 50,
    detectStoreApps = true,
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

  const limitPerStore = Math.max(1, Math.min(Number(maxProductsPerStore) || 50, 2000));
  const stores = (Array.isArray(storeUrls) ? storeUrls : [])
    .map(normalizeStoreUrl)
    .filter(Boolean);

  const allProducts = [];
  const storeSummaries = [];

  for (const store of stores) {
    const proxyUrl = proxyConfig ? await proxyConfig.newUrl() : undefined;
    let detectedApps = [];

    if (detectStoreApps) {
      try {
        const homeRes = await gotScraping({ url: store.origin, proxyUrl, timeout: { request: 15000 } });
        detectedApps = detectApps(homeRes.body || '');
      } catch (err) {
        log.debug(`Homepage app scan skipped for ${store.domain}`, { message: err.message });
      }
    }

    const storeProducts = [];
    const colHandle = String(collectionHandle || '').trim();
    const useCollection = Boolean(colHandle) || Boolean(sortByBestsellers);
    let fallbackToRoot = false;

    for (let page = 1; page <= 20 && storeProducts.length < limitPerStore; page += 1) {
      const pageSize = Math.min(250, limitPerStore - storeProducts.length);
      let url;
      if (useCollection && !fallbackToRoot) {
        const handle = colHandle || 'all';
        const sortQ = sortByBestsellers ? '&sort_by=best-selling' : '';
        url = `${store.origin}/collections/${encodeURIComponent(handle)}/products.json?limit=${pageSize}&page=${page}${sortQ}`;
      } else {
        url = `${store.origin}/products.json?limit=${pageSize}&page=${page}`;
      }

      let res;
      try {
        res = await gotScraping({
          url,
          proxyUrl,
          responseType: 'json',
          timeout: { request: 20000 },
          throwHttpErrors: false,
        });
      } catch (err) {
        log.warning(`Fetch error on ${url}`, { message: err.message });
        break;
      }

      if (res.statusCode !== 200 || !res.body || !Array.isArray(res.body.products)) {
        if (useCollection && !fallbackToRoot && page === 1) {
          fallbackToRoot = true;
          page = 0; // retry page 1 with /products.json
          continue;
        }
        log.warning(`Store ${store.domain} returned HTTP ${res.statusCode} on ${url}`);
        break;
      }

      const items = res.body.products;
      if (items.length === 0) break;

      for (const p of items) {
        const rank = storeProducts.length + 1;
        storeProducts.push(normalizeShopifyProduct(p, store.domain, store.origin, rank, detectedApps));
        if (storeProducts.length >= limitPerStore) break;
      }
    }

    allProducts.push(...storeProducts);
    storeSummaries.push({
      storeDomain: store.domain,
      productsExtracted: storeProducts.length,
      detectedApps,
    });
    log.info(`Store ${store.domain}: extracted ${storeProducts.length} products, ${detectedApps.length} apps.`);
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
