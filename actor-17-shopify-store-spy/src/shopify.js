const SHOPIFY_APP_SIGNATURES = [
  // Email & SMS Marketing
  ['Klaviyo', 'marketing', /klaviyo\.com|a\.klaviyo\.com/i],
  ['Omnisend', 'marketing', /omnisend\.com|soundestlink/i],
  ['Mailchimp', 'marketing', /chimpstatic\.com|list-manage\.com/i],
  ['Attentive SMS', 'marketing', /cdn\.attn\.tv/i],
  ['Postscript SMS', 'marketing', /sdk\.postscript\.io/i],
  ['Privy', 'marketing', /widget\.privy\.com/i],
  ['Justuno', 'marketing', /cdn\.justuno\.com/i],
  ['OptiMonk', 'marketing', /onsite\.optimonk\.com/i],
  ['Yotpo SMSBump', 'marketing', /smsbump\.com/i],
  // Reviews & UGC
  ['Yotpo', 'reviews', /staticw2\.yotpo\.com|yotpo\.com/i],
  ['Judge.me', 'reviews', /cdn\.judge\.me|judgeme/i],
  ['Loox', 'reviews', /loox\.io/i],
  ['Okendo', 'reviews', /okendo\.io/i],
  ['Stamped.io', 'reviews', /cdn1\.stamped\.io|stamped\.io/i],
  ['Junip', 'reviews', /juniphq\.com/i],
  ['Reviews.io', 'reviews', /widget\.reviews\.io/i],
  ['Bazaarvoice', 'reviews', /display\.ugc\.bazaarvoice\.com/i],
  // Subscriptions & Upsell
  ['Recharge Subscriptions', 'subscriptions', /rechargepayments\.com|rechargecdn/i],
  ['Skio Subscriptions', 'subscriptions', /skio\.com/i],
  ['Loop Subscriptions', 'subscriptions', /loopwork\.co/i],
  ['Rebuy Personalization', 'upsell', /cdn\.rebuyengine\.com|rebuyengine/i],
  ['Bold Commerce', 'upsell', /boldapps\.net|boldcommerce/i],
  ['Zipify', 'upsell', /zipify\.com/i],
  // Loyalty & Referrals
  ['Smile.io Loyalty', 'loyalty', /cdn\.sweettooth\.io|smile\.io/i],
  ['LoyaltyLion', 'loyalty', /sdk\.loyaltylion\.net/i],
  ['ReferralCandy', 'loyalty', /referralcandy\.com/i],
  // Support & Chat
  ['Gorgias', 'support', /config\.gorgias\.chat|gorgias/i],
  ['Zendesk', 'support', /static\.zdassets\.com|zendesk\.com/i],
  ['Intercom', 'support', /widget\.intercom\.io/i],
  ['Tidio', 'support', /code\.tidio\.co/i],
  ['Gladly', 'support', /cdn\.gladly\.com/i],
  // Payments & BNPL
  ['Shop Pay', 'payments', /shop\.app|shopify-payment-button/i],
  ['Afterpay', 'payments', /afterpay\.com/i],
  ['Klarna', 'payments', /klarna\.com|klarnacdn/i],
  ['Affirm', 'payments', /cdn1\.affirm\.com/i],
  ['Sezzle', 'payments', /widget\.sezzle\.com/i],
  ['PayPal Express', 'payments', /paypalobjects\.com|paypal\.com\/sdk/i],
  // Shipping & Returns
  ['Route Shipping Protection', 'logistics', /cdn\.routeapp\.io/i],
  ['Loop Returns', 'logistics', /loopreturns\.com/i],
  ['Narvar', 'logistics', /narvar\.com/i],
  // Page Builders
  ['PageFly', 'pageBuilder', /pagefly\.io/i],
  ['GemPages', 'pageBuilder', /gempages\.net/i],
  ['Shogun', 'pageBuilder', /getshogun\.com/i],
  // Attribution, Pixels & Analytics
  ['Triple Whale', 'analytics', /triplewhale\.com/i],
  ['Northbeam', 'analytics', /j\.northbeam\.io/i],
  ['Elevar', 'analytics', /getelevar\.com/i],
  ['Meta Pixel', 'analytics', /fbevents\.js/i],
  ['TikTok Pixel', 'analytics', /analytics\.tiktok\.com/i],
  ['Pinterest Tag', 'analytics', /s\.pinimg\.com\/ct\/core\.js/i],
  ['Snapchat Pixel', 'analytics', /sc-static\.net\/scevent\.min\.js/i],
  ['Google Analytics 4', 'analytics', /googletagmanager\.com\/gtag/i],
  ['Google Tag Manager', 'analytics', /googletagmanager\.com\/gtm\.js/i],
  ['Microsoft Clarity', 'analytics', /clarity\.ms\/tag/i],
  ['Hotjar', 'analytics', /static\.hotjar\.com/i],
];

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
const IGNORED_EMAILS = /\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|woff|woff2)$/i;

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

export function extractStoreProfile(html = '', domain = '') {
  const detectedApps = [];
  const appsByCategory = {};

  for (const [name, category, re] of SHOPIFY_APP_SIGNATURES) {
    if (re.test(html)) {
      detectedApps.push(name);
      if (!appsByCategory[category]) appsByCategory[category] = [];
      appsByCategory[category].push(name);
    }
  }

  // Extract Shopify theme name & currency from inline Shopify JS object
  const themeMatch = html.match(/Shopify\.theme\s*=\s*\{[^}]*"name"\s*:\s*"([^"]+)"/i);
  const currencyMatch = html.match(/Shopify\.currency\s*=\s*\{[^}]*"active"\s*:\s*"([A-Z]{3})"/i);
  const countryMatch = html.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/i);
  const titleMatch = html.match(/<title[^>]*>([^<]{1,200})<\/title>/i);

  // Extract social links
  const socials = {};
  const ig = html.match(/https?:\/\/(?:www\.)?instagram\.com\/[a-zA-Z0-9_.]+/i);
  const tt = html.match(/https?:\/\/(?:www\.)?tiktok\.com\/@[a-zA-Z0-9_.]+/i);
  const fb = html.match(/https?:\/\/(?:www\.)?facebook\.com\/[a-zA-Z0-9_.-]+/i);
  const yt = html.match(/https?:\/\/(?:www\.)?youtube\.com\/(?:@|channel\/|c\/)[a-zA-Z0-9_-]+/i);
  const pin = html.match(/https?:\/\/(?:www\.)?pinterest\.com\/[a-zA-Z0-9_-]+/i);
  if (ig) socials.instagram = ig[0];
  if (tt) socials.tiktok = tt[0];
  if (fb && !/sharer|tr\?/i.test(fb[0])) socials.facebook = fb[0];
  if (yt) socials.youtube = yt[0];
  if (pin) socials.pinterest = pin[0];

  // Extract store contact emails
  const emailSet = new Set();
  for (const m of (html.match(EMAIL_REGEX) || [])) {
    const e = m.toLowerCase();
    if (!IGNORED_EMAILS.test(e) && !/shopify\.com|sentry\.io|example\.com|w3\.org/i.test(e) && e.length < 70) {
      emailSet.add(e);
    }
  }

  return {
    storeDomain: domain,
    storeTitle: titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : null,
    shopifyTheme: themeMatch ? themeMatch[1] : null,
    currency: currencyMatch ? currencyMatch[1] : null,
    country: countryMatch ? countryMatch[1] : null,
    detectedAppsCount: detectedApps.length,
    detectedApps,
    appsByCategory,
    socials,
    contactEmails: Array.from(emailSet).slice(0, 5),
  };
}

function stripHtml(html) {
  if (!html) return null;
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
}

export function normalizeShopifyProduct(p, storeDomain, origin, rank, storeProfile) {
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const firstVar = variants[0] ?? {};
  const prices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
  const price = prices.length > 0 ? Math.min(...prices) : (Number(firstVar.price) || 0);
  const maxPrice = prices.length > 0 ? Math.max(...prices) : price;
  const comparePrices = variants
    .map((v) => Number(v.compare_at_price))
    .filter((n) => Number.isFinite(n) && n > 0);
  const compareAt = comparePrices.length > 0 ? Math.max(...comparePrices) : null;
  const discountPct = compareAt && compareAt > price
    ? Math.round(((compareAt - price) / compareAt) * 100)
    : 0;
  const inStock = variants.some((v) => v.available === true);
  const availableVariants = variants.filter((v) => v.available === true).length;
  const skus = variants.map((v) => v.sku).filter(Boolean).slice(0, 15);
  const barcodes = Array.from(new Set(variants.map((v) => v.barcode).filter(Boolean))).slice(0, 15);
  const weightGrams = Number(firstVar.grams) || null;
  const options = Array.isArray(p.options)
    ? p.options.map((o) => ({ name: o.name || null, values: Array.isArray(o.values) ? o.values.slice(0, 20) : [] }))
    : [];
  const tags = Array.isArray(p.tags)
    ? p.tags
    : (typeof p.tags === 'string' && p.tags ? p.tags.split(',').map((t) => t.trim()).filter(Boolean) : []);

  let daysSincePublished = null;
  const pubDateStr = p.published_at || p.created_at || null;
  if (pubDateStr) {
    const pubMs = Date.parse(pubDateStr);
    if (!Number.isNaN(pubMs)) {
      daysSincePublished = Math.max(0, Math.floor((Date.now() - pubMs) / (1000 * 60 * 60 * 24)));
    }
  }

  const variantSummary = variants.slice(0, 15).map((v) => ({
    title: v.title || 'Default',
    sku: v.sku || null,
    barcode: v.barcode || null,
    grams: Number(v.grams) || null,
    price: Number(v.price) || 0,
    compareAtPrice: v.compare_at_price ? Number(v.compare_at_price) : null,
    available: Boolean(v.available),
  }));

  return {
    storeDomain,
    storeCurrency: storeProfile?.currency || null,
    shopifyTheme: storeProfile?.shopifyTheme || null,
    bestsellerRank: rank,
    productId: p.id ? String(p.id) : null,
    handle: p.handle ?? null,
    title: p.title ?? null,
    vendor: p.vendor ?? null,
    productType: p.product_type ?? null,
    tags,
    price,
    maxPrice,
    compareAtPrice: compareAt,
    discountPct,
    isOnSale: discountPct > 0,
    inStock,
    stockRatioPct: variants.length > 0 ? Math.round((availableVariants / variants.length) * 100) : 0,
    variantCount: variants.length,
    availableVariants,
    skus,
    barcodes,
    weightGrams,
    options,
    variantSummary,
    primaryImage: (p.images ?? [])[0]?.src ?? null,
    imageCount: (p.images ?? []).length,
    description: stripHtml(p.body_html),
    daysSincePublished,
    isNewArrival: daysSincePublished !== null && daysSincePublished <= 30,
    createdAt: p.created_at ?? null,
    updatedAt: p.updated_at ?? null,
    publishedAt: p.published_at ?? null,
    detectedStoreAppsCount: storeProfile?.detectedAppsCount || 0,
    detectedStoreApps: storeProfile?.detectedApps || [],
    storeSocials: storeProfile?.socials || {},
    productUrl: p.handle ? `${origin}/products/${p.handle}` : origin,
    scrapedAt: new Date().toISOString(),
  };
}
