const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{4}/g;

const IGNORED_EMAIL_EXTS = /\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|woff|woff2|ttf|pdf|mp4|zip)$/i;
const IGNORED_EMAIL_DOMAINS = new Set(['example.com', 'sentry.io', 'wixpress.com', 'domain.com', 'email.com', 'test.com']);

const TECH_SIGNATURES = [
  ['Stripe', /js\.stripe\.com|stripe\.com\/v3/i],
  ['Shopify', /cdn\.shopify\.com|Shopify\.theme/i],
  ['HubSpot', /js\.hs-scripts\.com|hsforms\.net|hubspot/i],
  ['Salesforce', /force\.com|salesforce\.com|pardot\.com/i],
  ['Intercom', /widget\.intercom\.io|intercomcdn\.com/i],
  ['Zendesk', /static\.zdassets\.com|zendesk\.com/i],
  ['Segment', /cdn\.segment\.com|analytics\.js/i],
  ['Google Analytics 4', /googletagmanager\.com\/gtag|G-[A-Z0-9]{6,}/i],
  ['Google Tag Manager', /googletagmanager\.com\/gtm\.js/i],
  ['Meta Pixel', /connect\.facebook\.net\/.*fbevents\.js/i],
  ['LinkedIn Insight', /snap\.licdn\.com\/li\.lms-analytics/i],
  ['Hotjar', /static\.hotjar\.com/i],
  ['Mixpanel', /cdn\.mxpnl\.com|mixpanel/i],
  ['PostHog', /posthog\.com|app\.posthog/i],
  ['Cloudflare', /cloudflareinsights\.com|__cf_bm|cdn-cgi/i],
  ['Next.js', /_next\/static|__NEXT_DATA__/i],
  ['React', /react-dom|data-reactroot/i],
  ['WordPress', /wp-content\/|wp-includes\//i],
  ['Webflow', /assets\.website-files\.com|webflow\.com/i],
  ['Framer', /framerusercontent\.com|framer\.com/i],
  ['Vercel', /vercel\.app|vercel-insights/i],
  ['AWS CloudFront', /cloudfront\.net/i],
  ['Sentry', /browser\.sentry-cdn\.com|sentry\.io/i],
  ['Crisp', /client\.crisp\.chat/i],
  ['Drift', /js\.driftt\.com/i],
  ['Calendly', /assets\.calendly\.com|calendly\.com/i],
];

const ATS_PATTERNS = [
  ['Greenhouse', /boards\.greenhouse\.io|job-boards\.greenhouse\.io/i],
  ['Lever', /jobs\.lever\.co/i],
  ['Ashby', /jobs\.ashbyhq\.com/i],
  ['Workday', /myworkdayjobs\.com/i],
  ['Workable', /apply\.workable\.com/i],
  ['Rippling', /ats\.rippling\.com/i],
  ['BambooHR', /bamboohr\.com\/careers/i],
];

export function normalizeDomainInput(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    const domain = u.hostname.replace(/^www\./i, '').toLowerCase();
    return { domain, startUrl: `${u.protocol}//${u.hostname}/` };
  } catch {
    return null;
  }
}

export function extractSignalsFromHtml(html, $, baseUrl) {
  const emails = new Set();
  const phones = new Set();
  const techStack = new Set();
  const socials = {};
  let atsProvider = null;
  let careersUrl = null;
  let pricingUrl = null;
  const subpages = [];

  // Emails from mailto: links and raw text
  $('a[href^="mailto:"]').each((_, el) => {
    const addr = ($(el).attr('href') || '').replace(/^mailto:/i, '').split('?')[0].trim().toLowerCase();
    if (addr && addr.includes('@') && !IGNORED_EMAIL_EXTS.test(addr)) emails.add(addr);
  });

  const textBody = $('body').text() || '';
  for (const m of (textBody.match(EMAIL_REGEX) || [])) {
    const e = m.toLowerCase().trim();
    const dom = e.split('@')[1] || '';
    if (!IGNORED_EMAIL_EXTS.test(e) && !IGNORED_EMAIL_DOMAINS.has(dom) && e.length < 80) {
      emails.add(e);
    }
  }

  // Phones from tel: links (most reliable) + strict regex fallback
  $('a[href^="tel:"]').each((_, el) => {
    const p = ($(el).attr('href') || '').replace(/^tel:/i, '').trim();
    if (p.replace(/\D/g, '').length >= 7 && p.replace(/\D/g, '').length <= 15) phones.add(p);
  });
  if (phones.size === 0) {
    for (const m of (textBody.match(PHONE_REGEX) || []).slice(0, 5)) {
      const digits = m.replace(/\D/g, '');
      if (digits.length >= 10 && digits.length <= 13 && !/^0+$/.test(digits)) phones.add(m.trim());
    }
  }

  // Tech stack signatures
  for (const [name, regex] of TECH_SIGNATURES) {
    if (regex.test(html)) techStack.add(name);
  }

  // Links: socials, ATS, pricing, careers, subpages
  const baseHost = new URL(baseUrl).hostname.replace(/^www\./i, '').toLowerCase();

  $('a[href]').each((_, el) => {
    const rawHref = ($(el).attr('href') || '').trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) return;
    let abs;
    try {
      abs = new URL(rawHref, baseUrl).href;
    } catch {
      return;
    }

    if (/linkedin\.com\/company\//i.test(abs) && !socials.linkedinUrl) socials.linkedinUrl = abs.split('?')[0];
    if (/(?:twitter\.com|x\.com)\/[a-zA-Z0-9_]+/i.test(abs) && !/share|intent/i.test(abs) && !socials.twitterUrl) socials.twitterUrl = abs.split('?')[0];
    if (/github\.com\/[a-zA-Z0-9_-]+/i.test(abs) && !socials.githubUrl) socials.githubUrl = abs.split('?')[0];
    if (/youtube\.com\/(?:@|channel\/|c\/)/i.test(abs) && !socials.youtubeUrl) socials.youtubeUrl = abs.split('?')[0];
    if (/instagram\.com\/[a-zA-Z0-9_.]+/i.test(abs) && !socials.instagramUrl) socials.instagramUrl = abs.split('?')[0];

    for (const [atsName, atsRe] of ATS_PATTERNS) {
      if (atsRe.test(abs)) {
        atsProvider = atsName;
        careersUrl = abs;
      }
    }

    try {
      const u = new URL(abs);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      const path = u.pathname.toLowerCase();
      if (host === baseHost) {
        if (/^\/(pricing|plans)\b/.test(path) && !pricingUrl) pricingUrl = abs;
        if (/^\/(careers|jobs|hiring)\b/.test(path) && !careersUrl) careersUrl = abs;
        if (/^\/(contact|contact-us|about|about-us|pricing|careers|jobs)\/?$/.test(path)) {
          subpages.push(abs);
        }
      }
    } catch {}
  });

  const title = ($('title').first().text() || '').trim().slice(0, 200) || null;
  const metaDescription = ($('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '').trim().slice(0, 400) || null;

  return {
    title,
    metaDescription,
    emails: Array.from(emails),
    phones: Array.from(phones).slice(0, 5),
    techStack: Array.from(techStack),
    socials,
    atsProvider,
    careersUrl,
    pricingUrl,
    subpages: Array.from(new Set(subpages)).slice(0, 4),
  };
}
