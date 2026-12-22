import { promises as dns } from 'node:dns';

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{4}/g;

const IGNORED_EMAIL_EXTS = /\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|woff|woff2|ttf|pdf|mp4|zip|map)$/i;
const IGNORED_EMAIL_DOMAINS = new Set([
  'example.com', 'sentry.io', 'wixpress.com', 'domain.com', 'email.com',
  'test.com', 'yourdomain.com', 'company.com', 'acme.com', 'placeholder.com',
]);

const ROLE_EMAIL_MAP = {
  sales: /^(sales|hello|hi|contact|info|team|bizdev|business|partnerships|growth|demo|inquiries|enquiry)@/i,
  support: /^(support|help|care|service|cs|customerservice|billing|accounts)@/i,
  press: /^(press|media|pr|news|marketing)@/i,
  legal: /^(legal|privacy|security|compliance|dpo|abuse|dmca|hr|jobs|careers|recruiting|talent)@/i,
};

const TECH_SIGNATURES = [
  // Payments & Billing
  ['Stripe', 'payments', /js\.stripe\.com|stripe\.com\/v3/i],
  ['Paddle', 'payments', /cdn\.paddle\.com|paddle\.js/i],
  ['Chargebee', 'payments', /js\.chargebee\.com|chargebee/i],
  ['Braintree', 'payments', /js\.braintreegateway\.com/i],
  ['PayPal', 'payments', /paypal\.com\/sdk\/js|paypalobjects\.com/i],
  // CRM & Marketing Automation
  ['HubSpot', 'crm', /js\.hs-scripts\.com|hsforms\.net|hubspot/i],
  ['Salesforce', 'crm', /force\.com|salesforce\.com|pardot\.com/i],
  ['Marketo', 'crm', /munchkin\.marketo\.net|mktoresp\.com/i],
  ['ActiveCampaign', 'crm', /trackcmp\.net|activehosted\.com/i],
  ['Klaviyo', 'crm', /klaviyo\.com|a\.klaviyo\.com/i],
  ['Mailchimp', 'crm', /chimpstatic\.com|list-manage\.com/i],
  ['Customer.io', 'crm', /assets\.customer\.io|track\.customer\.io/i],
  ['Clearbit', 'crm', /tag\.clearbitscripts\.com|clearbit\.com/i],
  ['6sense', 'crm', /j\.6sc\.co|6sense\.com/i],
  ['Demandbase', 'crm', /tag\.demandbase\.com/i],
  ['Calendly', 'crm', /assets\.calendly\.com|calendly\.com/i],
  ['Chili Piper', 'crm', /js\.chilipiper\.com/i],
  // Support & Chat
  ['Intercom', 'support', /widget\.intercom\.io|intercomcdn\.com/i],
  ['Zendesk', 'support', /static\.zdassets\.com|zendesk\.com/i],
  ['Crisp', 'support', /client\.crisp\.chat/i],
  ['Drift', 'support', /js\.driftt\.com/i],
  ['Front', 'support', /chat-assets\.frontapp\.com/i],
  ['Freshdesk', 'support', /widget\.freshworks\.com|freshdesk\.com/i],
  ['Gorgias', 'support', /config\.gorgias\.chat/i],
  // Analytics & Product
  ['Segment', 'analytics', /cdn\.segment\.com|analytics\.js/i],
  ['Google Analytics 4', 'analytics', /googletagmanager\.com\/gtag|G-[A-Z0-9]{6,}/i],
  ['Google Tag Manager', 'analytics', /googletagmanager\.com\/gtm\.js/i],
  ['Meta Pixel', 'analytics', /connect\.facebook\.net\/.*fbevents\.js/i],
  ['LinkedIn Insight', 'analytics', /snap\.licdn\.com\/li\.lms-analytics/i],
  ['Hotjar', 'analytics', /static\.hotjar\.com/i],
  ['Microsoft Clarity', 'analytics', /clarity\.ms\/tag/i],
  ['Mixpanel', 'analytics', /cdn\.mxpnl\.com|mixpanel/i],
  ['Amplitude', 'analytics', /cdn\.amplitude\.com/i],
  ['PostHog', 'analytics', /posthog\.com|app\.posthog\.com/i],
  ['Heap', 'analytics', /cdn\.heapanalytics\.com/i],
  ['Plausible', 'analytics', /plausible\.io\/js/i],
  ['FullStory', 'analytics', /fullstory\.com\/s\/fs\.js/i],
  ['Datadog RUM', 'analytics', /datadoghq-browser-agent/i],
  ['LaunchDarkly', 'analytics', /launchdarkly\.com/i],
  ['Optimizely', 'analytics', /cdn\.optimizely\.com/i],
  // Frontend, CMS & E-commerce
  ['Next.js', 'frontend', /_next\/static|__NEXT_DATA__/i],
  ['React', 'frontend', /react-dom|data-reactroot/i],
  ['Vue.js', 'frontend', /__vue__|vue\.runtime/i],
  ['Nuxt', 'frontend', /__NUXT__|_nuxt\//i],
  ['Astro', 'frontend', /astro-island|data-astro-/i],
  ['WordPress', 'cms', /wp-content\/|wp-includes\//i],
  ['Webflow', 'cms', /assets\.website-files\.com|webflow\.com/i],
  ['Framer', 'cms', /framerusercontent\.com|framer\.com/i],
  ['Contentful', 'cms', /ctfassets\.net/i],
  ['Sanity', 'cms', /cdn\.sanity\.io/i],
  ['Shopify', 'ecommerce', /cdn\.shopify\.com|Shopify\.theme/i],
  ['WooCommerce', 'ecommerce', /woocommerce/i],
  ['BigCommerce', 'ecommerce', /cdn\d+\.bigcommerce\.com/i],
  // Cloud, Auth & Observability
  ['Cloudflare', 'infra', /cloudflareinsights\.com|__cf_bm|cdn-cgi/i],
  ['Vercel', 'infra', /vercel\.app|vercel-insights|vitals\.vercel-insights/i],
  ['AWS CloudFront', 'infra', /cloudfront\.net/i],
  ['Fastly', 'infra', /fastly\.net/i],
  ['Sentry', 'infra', /browser\.sentry-cdn\.com|sentry\.io/i],
  ['Auth0', 'auth', /cdn\.auth0\.com|auth0\.com/i],
  ['Clerk', 'auth', /clerk\.accounts\.dev|clerk\.com/i],
  ['Okta', 'auth', /oktacdn\.com|okta\.com/i],
  ['Supabase', 'infra', /supabase\.co/i],
  ['Firebase', 'infra', /firebaseapp\.com|gstatic\.com\/firebasejs/i],
];

const ATS_PATTERNS = [
  ['Greenhouse', /boards\.greenhouse\.io|job-boards\.greenhouse\.io/i],
  ['Lever', /jobs\.lever\.co/i],
  ['Ashby', /jobs\.ashbyhq\.com/i],
  ['Workday', /myworkdayjobs\.com/i],
  ['Workable', /apply\.workable\.com/i],
  ['Rippling', /ats\.rippling\.com/i],
  ['BambooHR', /bamboohr\.com\/careers/i],
  ['SmartRecruiters', /jobs\.smartrecruiters\.com/i],
  ['Recruitee', /recruitee\.com/i],
  ['Personio', /jobs\.personio\.(?:de|com)/i],
  ['Teamtailor', /teamtailor\.com/i],
  ['Dover', /app\.dover\.com\/apply/i],
  ['Wellfound', /wellfound\.com\/company\//i],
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

export async function resolveDomainDnsIntel(domain) {
  const result = {
    hasValidMx: false,
    emailProvider: 'Unknown',
    mxRecords: [],
    hasSpf: false,
    hasDmarc: false,
  };

  try {
    const mx = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error('MX timeout')), 4000)),
    ]);
    if (Array.isArray(mx) && mx.length > 0) {
      mx.sort((a, b) => a.priority - b.priority);
      const hosts = mx.map((r) => String(r.exchange || '').toLowerCase());
      result.hasValidMx = true;
      result.mxRecords = hosts.slice(0, 5);
      const joined = hosts.join(' ');
      if (/google\.com|googlemail\.com|aspmx/i.test(joined)) result.emailProvider = 'Google Workspace';
      else if (/outlook\.com|protection\.outlook\.com|microsoft/i.test(joined)) result.emailProvider = 'Microsoft 365';
      else if (/protonmail\.ch|proton\.me/i.test(joined)) result.emailProvider = 'Proton Mail';
      else if (/zoho\.com|zoho\.eu/i.test(joined)) result.emailProvider = 'Zoho Mail';
      else if (/pphosted\.com|proofpoint/i.test(joined)) result.emailProvider = 'Proofpoint (Enterprise)';
      else if (/mimecast\.com/i.test(joined)) result.emailProvider = 'Mimecast (Enterprise)';
      else if (/fastmail\.com|messagingengine\.com/i.test(joined)) result.emailProvider = 'Fastmail';
      else if (/yahoodns\.net/i.test(joined)) result.emailProvider = 'Yahoo Mail';
      else if (/amazonses\.com/i.test(joined)) result.emailProvider = 'Amazon SES';
      else result.emailProvider = hosts[0] || 'Custom MX';
    }
  } catch {
    // No MX or DNS timeout
  }

  try {
    const txts = await Promise.race([
      dns.resolveTxt(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error('TXT timeout')), 3000)),
    ]);
    const flat = (txts || []).map((chunks) => chunks.join('')).join('\n');
    result.hasSpf = /v=spf1/i.test(flat);
  } catch {
    // ignore
  }

  try {
    const dmarcTxts = await Promise.race([
      dns.resolveTxt(`_dmarc.${domain}`),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DMARC timeout')), 3000)),
    ]);
    const flat = (dmarcTxts || []).map((chunks) => chunks.join('')).join('\n');
    result.hasDmarc = /v=DMARC1/i.test(flat);
  } catch {
    // ignore
  }

  return result;
}

function extractJsonLdOrg($) {
  const org = {
    legalName: null,
    logoUrl: null,
    foundingDate: null,
    hqAddress: null,
    sameAs: [],
    emails: [],
    phones: [],
  };

  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).html();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const nodes = Array.isArray(parsed)
        ? parsed
        : (Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed]);

      for (const node of nodes) {
        if (!node || typeof node !== 'object') continue;
        const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
        const isOrg = types.some((t) => /^(Organization|Corporation|LocalBusiness|Company)$/i.test(String(t || '')));
        if (!isOrg) continue;

        if (!org.legalName && typeof node.name === 'string') org.legalName = node.name.trim();
        if (!org.foundingDate && typeof node.foundingDate === 'string') org.foundingDate = node.foundingDate.trim();
        if (!org.logoUrl) {
          if (typeof node.logo === 'string') org.logoUrl = node.logo;
          else if (node.logo && typeof node.logo.url === 'string') org.logoUrl = node.logo.url;
        }
        if (typeof node.email === 'string') org.emails.push(node.email.replace(/^mailto:/i, '').trim().toLowerCase());
        if (typeof node.telephone === 'string') org.phones.push(node.telephone.trim());
        if (Array.isArray(node.sameAs)) {
          for (const s of node.sameAs) {
            if (typeof s === 'string') org.sameAs.push(s);
          }
        }
        if (!org.hqAddress && node.address && typeof node.address === 'object') {
          const a = node.address;
          const parts = [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode, a.addressCountry]
            .map((v) => (typeof v === 'object' ? v?.name : v))
            .filter(Boolean);
          if (parts.length > 0) org.hqAddress = parts.join(', ');
        }
        if (Array.isArray(node.contactPoint)) {
          for (const cp of node.contactPoint) {
            if (cp?.email) org.emails.push(String(cp.email).replace(/^mailto:/i, '').trim().toLowerCase());
            if (cp?.telephone) org.phones.push(String(cp.telephone).trim());
          }
        }
      }
    } catch {
      // malformed JSON-LD
    }
  });

  return org;
}

export function extractSignalsFromHtml(html, $, baseUrl) {
  const emails = new Set();
  const phones = new Set();
  const techStack = new Set();
  const techByCategory = {};
  const socials = {};
  let atsProvider = null;
  let careersUrl = null;
  let pricingUrl = null;
  const subpages = [];

  const jsonLd = extractJsonLdOrg($);
  for (const e of jsonLd.emails) {
    if (e.includes('@') && !IGNORED_EMAIL_EXTS.test(e)) emails.add(e);
  }
  for (const p of jsonLd.phones) {
    if (p.replace(/\D/g, '').length >= 7) phones.add(p);
  }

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

  // Phones from tel: links + strict regex fallback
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

  // 55+ categorized tech stack signatures
  for (const [name, category, regex] of TECH_SIGNATURES) {
    if (regex.test(html)) {
      techStack.add(name);
      if (!techByCategory[category]) techByCategory[category] = [];
      techByCategory[category].push(name);
    }
  }

  // Collect socials & messaging platforms from JSON-LD sameAs and links
  const checkSocial = (url) => {
    if (/linkedin\.com\/company\//i.test(url) && !socials.linkedinUrl) socials.linkedinUrl = url.split('?')[0];
    if (/(?:twitter\.com|x\.com)\/[a-zA-Z0-9_]+/i.test(url) && !/share|intent/i.test(url) && !socials.twitterUrl) socials.twitterUrl = url.split('?')[0];
    if (/github\.com\/[a-zA-Z0-9_-]+/i.test(url) && !socials.githubUrl) socials.githubUrl = url.split('?')[0];
    if (/youtube\.com\/(?:@|channel\/|c\/)/i.test(url) && !socials.youtubeUrl) socials.youtubeUrl = url.split('?')[0];
    if (/instagram\.com\/[a-zA-Z0-9_.]+/i.test(url) && !socials.instagramUrl) socials.instagramUrl = url.split('?')[0];
    if (/crunchbase\.com\/organization\//i.test(url) && !socials.crunchbaseUrl) socials.crunchbaseUrl = url.split('?')[0];
    if (/facebook\.com\/[a-zA-Z0-9_.-]+/i.test(url) && !/sharer|share\.php|tr\?/i.test(url) && !socials.facebookUrl) socials.facebookUrl = url.split('?')[0];
    if (/tiktok\.com\/@[a-zA-Z0-9_.]+/i.test(url) && !socials.tiktokUrl) socials.tiktokUrl = url.split('?')[0];
    if (/threads\.net\/@[a-zA-Z0-9_.]+/i.test(url) && !socials.threadsUrl) socials.threadsUrl = url.split('?')[0];
    if (/(?:discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9-]+/i.test(url) && !socials.discordUrl) socials.discordUrl = url.split('?')[0];
    if (/(?:t\.me|telegram\.me)\/[a-zA-Z0-9_]+/i.test(url) && !socials.telegramUrl) socials.telegramUrl = url.split('?')[0];
    if (/(?:wa\.me|api\.whatsapp\.com\/send)/i.test(url) && !socials.whatsappUrl) socials.whatsappUrl = url;
  };
  for (const s of jsonLd.sameAs) checkSocial(s);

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

    checkSocial(abs);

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
        if (/^\/(contact|contact-us|about|about-us|pricing|careers|jobs|security|trust)\/?$/.test(path)) {
          subpages.push(abs);
        }
      }
    } catch {}
  });

  // Enterprise & B2B Buying Signals
  const lowerText = textBody.toLowerCase();
  const enterpriseSignals = [];
  if (/\bsoc\s?2\b/i.test(lowerText)) enterpriseSignals.push('SOC 2');
  if (/\biso\s?27001\b/i.test(lowerText)) enterpriseSignals.push('ISO 27001');
  if (/\bhipaa\b/i.test(lowerText)) enterpriseSignals.push('HIPAA');
  if (/\bgdpr\b/i.test(lowerText)) enterpriseSignals.push('GDPR');
  if (/\bsso\b|\bsaml\b|single sign-on/i.test(lowerText)) enterpriseSignals.push('Enterprise SSO/SAML');
  if (/book a demo|request a demo|schedule a demo|contact sales/i.test(lowerText)) enterpriseSignals.push('Sales-Led Demo CTA');
  if (/start free trial|get started free|sign up free/i.test(lowerText)) enterpriseSignals.push('PLG Free Trial');

  const title = ($('title').first().text() || '').trim().slice(0, 200) || null;
  const metaDescription = (
    $('meta[name="description"]').attr('content') ||
    $('meta[property="og:description"]').attr('content') || ''
  ).trim().slice(0, 400) || null;

  return {
    title,
    metaDescription,
    jsonLd,
    emails: Array.from(emails),
    phones: Array.from(phones).slice(0, 5),
    techStack: Array.from(techStack),
    techByCategory,
    socials,
    atsProvider,
    careersUrl,
    pricingUrl,
    enterpriseSignals,
    subpages: Array.from(new Set(subpages)).slice(0, 5),
  };
}

export function classifyEmails(emails) {
  const salesEmails = [];
  const supportEmails = [];
  const personalEmails = [];
  for (const e of emails) {
    if (ROLE_EMAIL_MAP.sales.test(e)) salesEmails.push(e);
    else if (ROLE_EMAIL_MAP.support.test(e)) supportEmails.push(e);
    else if (!ROLE_EMAIL_MAP.press.test(e) && !ROLE_EMAIL_MAP.legal.test(e)) personalEmails.push(e);
  }
  return { salesEmails, supportEmails, personalEmails };
}

export function computeLeadScore(rec) {
  let score = 0;
  if (rec.status === 'OK') score += 15;
  if (rec.emails.length > 0) score += 20;
  if (rec.salesEmails.length > 0 || rec.personalEmails.length > 0) score += 10;
  if (rec.hasValidMx) score += 10;
  if (rec.linkedinUrl) score += 10;
  if (rec.techStack.length >= 3) score += 10;
  if (rec.hasPricingPage) score += 10;
  if (rec.atsProvider || rec.careersUrl) score += 10;
  if (rec.enterpriseSignals.length > 0) score += 5;
  return Math.min(100, score);
}
