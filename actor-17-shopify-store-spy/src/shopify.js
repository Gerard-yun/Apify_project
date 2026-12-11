const SHOPIFY_APP_SIGNATURES = [
  ['Klaviyo', /klaviyo\.com|a\.klaviyo\.com/i],
  ['Yotpo', /staticw2\.yotpo\.com|yotpo/i],
  ['Judge.me', /cdn\.judge\.me|judgeme/i],
  ['Loox', /loox\.io/i],
  ['Okendo', /okendo\.io/i],
  ['Recharge Subscriptions', /rechargepayments\.com|rechargecdn/i],
  ['Gorgias', /config\.gorgias\.chat|gorgias/i],
  ['Attentive SMS', /cdn\.attn\.tv/i],
  ['Postscript SMS', /sdk\.postscript\.io/i],
  ['Privy', /widget\.privy\.com/i],
  ['Smile.io Loyalty', /cdn\.sweettooth\.io|smile\.io/i],
  ['Afterpay', /afterpay\.com/i],
  ['Klarna', /klarna\.com|klarnacdn/i],
  ['Shop Pay', /shop\.app|shopify-payment-button/i],
  ['Triple Whale', /triplewhale\.com/i],
  ['Meta Pixel', /fbevents\.js/i],
  ['TikTok Pixel', /analytics\.tiktok\.com/i],
  ['Google Analytics 4', /googletagmanager\.com\/gtag/i],
];

export function normalizeStoreUrl(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    return {
      domain: u.hostname.replace(/^www\./i, '').toLowerCase(),
      origin: `${u.protocol}//${u.hostname}`,
    };
  } catch {
    return null;
  }
}

export function detectApps(html = '') {
  const found = [];
  for (const [name, re] of SHOPIFY_APP_SIGNATURES) {
    if (re.test(html)) found.push(name);
  }
  return found;
}

function stripHtml(html) {
  if (!html) return null;
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
}

export function normalizeShopifyProduct(p, storeDomain, origin, rank, detectedApps) {
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const firstVar = variants[0] ?? {};
  const prices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
  const price = prices.length > 0 ? Math.min(...prices) : (Number(firstVar.price) || 0);
  const compareAt = Number(firstVar.compare_at_price) || null;
  const discountPct = compareAt && compareAt > price
    ? Math.round(((compareAt - price) / compareAt) * 100)
    : 0;
  const inStock = variants.some((v) => v.available === true);
  const skus = variants.map((v) => v.sku).filter(Boolean).slice(0, 10);

  return {
    storeDomain,
    bestsellerRank: rank,
    productId: p.id ? String(p.id) : null,
    handle: p.handle ?? null,
    title: p.title ?? null,
    vendor: p.vendor ?? null,
    productType: p.product_type ?? null,
    tags: Array.isArray(p.tags) ? p.tags : (typeof p.tags === 'string' && p.tags ? p.tags.split(',').map((t) => t.trim()) : []),
    price,
    maxPrice: prices.length > 0 ? Math.max(...prices) : price,
    compareAtPrice: compareAt,
    discountPct,
    inStock,
    variantCount: variants.length,
    availableVariants: variants.filter((v) => v.available === true).length,
    skus,
    primaryImage: (p.images ?? [])[0]?.src ?? null,
    imageCount: (p.images ?? []).length,
    description: stripHtml(p.body_html),
    createdAt: p.created_at ?? null,
    updatedAt: p.updated_at ?? null,
    publishedAt: p.published_at ?? null,
    detectedStoreApps: detectedApps,
    productUrl: p.handle ? `${origin}/products/${p.handle}` : origin,
  };
}
