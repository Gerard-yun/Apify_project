function analyzeCurrentPage() {
  const html = document.documentElement.outerHTML || '';
  const bodyText = document.body?.innerText || '';
  const title = (document.title || '').trim();
  const metaDesc = (document.querySelector('meta[name="description"]')?.getAttribute('content') || '').trim();
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || null;
  const viewport = document.querySelector('meta[name="viewport"]')?.getAttribute('content') || null;
  const lang = document.documentElement.getAttribute('lang') || null;
  const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || null;
  const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || null;
  const h1Count = document.querySelectorAll('h1').length;
  const h2Count = document.querySelectorAll('h2').length;

  const imgs = Array.from(document.querySelectorAll('img'));
  const imagesMissingAlt = imgs.filter((img) => !(img.getAttribute('alt') || '').trim()).length;

  const schemaTypes = new Set();
  document.querySelectorAll('script[type="application/ld+json"]').forEach((el) => {
    try {
      const parsed = JSON.parse(el.textContent || '{}');
      const arr = Array.isArray(parsed) ? parsed : (parsed['@graph'] || [parsed]);
      arr.forEach((item) => {
        if (!item) return;
        const t = item['@type'];
        if (Array.isArray(t)) t.forEach((x) => schemaTypes.add(String(x)));
        else if (t) schemaTypes.add(String(t));
      });
    } catch {}
  });

  const issues = [];
  let score = 100;
  if (!title) { issues.push('Missing <title> tag'); score -= 18; }
  else if (title.length < 30 || title.length > 65) { issues.push(`Title length (${title.length}) outside 30-65 chars`); score -= 6; }
  if (!metaDesc) { issues.push('Missing meta description'); score -= 14; }
  else if (metaDesc.length < 70 || metaDesc.length > 165) { issues.push(`Meta desc (${metaDesc.length}) outside 70-165 chars`); score -= 5; }
  if (h1Count === 0) { issues.push('Missing H1 heading'); score -= 12; }
  else if (h1Count > 1) { issues.push(`Multiple H1s (${h1Count})`); score -= 5; }
  if (!canonical) { issues.push('Missing canonical link'); score -= 8; }
  if (!viewport) { issues.push('Missing viewport tag'); score -= 8; }
  if (!lang) { issues.push('Missing html lang attribute'); score -= 4; }
  if (!ogTitle || !ogImage) { issues.push('Incomplete OpenGraph tags'); score -= 6; }
  if (schemaTypes.size === 0) { issues.push('No JSON-LD Schema.org found'); score -= 6; }
  if (imagesMissingAlt > 0) { issues.push(`${imagesMissingAlt} image(s) missing alt`); score -= Math.min(10, imagesMissingAlt * 2); }
  score = Math.max(0, score);

  const TECH = [
    ['Shopify', /cdn\.shopify\.com|Shopify\.theme/i],
    ['Klaviyo', /klaviyo\.com/i],
    ['Yotpo', /yotpo\.com/i],
    ['Judge.me', /judge\.me/i],
    ['Recharge', /rechargepayments\.com|rechargecdn/i],
    ['Gorgias', /gorgias\.chat/i],
    ['Stripe', /js\.stripe\.com|stripe\.com\/v3/i],
    ['HubSpot', /hs-scripts\.com|hubspot/i],
    ['Salesforce', /salesforce\.com|pardot\.com/i],
    ['Intercom', /intercom\.io|intercomcdn/i],
    ['Zendesk', /zdassets\.com|zendesk\.com/i],
    ['GA4', /googletagmanager\.com\/gtag|G-[A-Z0-9]{6,}/i],
    ['GTM', /googletagmanager\.com\/gtm\.js/i],
    ['Meta Pixel', /fbevents\.js/i],
    ['TikTok Pixel', /analytics\.tiktok\.com/i],
    ['Cloudflare', /cloudflareinsights|cdn-cgi/i],
    ['Next.js', /_next\/static|__NEXT_DATA__/i],
    ['React', /react-dom|data-reactroot/i],
    ['WordPress', /wp-content\//i],
    ['Webflow', /website-files\.com|webflow/i],
  ];
  const techStack = TECH.filter(([, re]) => re.test(html)).map(([name]) => name);

  const emailRe = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g;
  const emails = new Set();
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    const addr = (a.getAttribute('href') || '').replace(/^mailto:/i, '').split('?')[0].trim().toLowerCase();
    if (addr.includes('@')) emails.add(addr);
  });
  (bodyText.match(emailRe) || []).forEach((e) => {
    if (!/\.(png|jpg|svg|webp|js|css)$/i.test(e)) emails.add(e.toLowerCase());
  });

  const socials = {};
  document.querySelectorAll('a[href]').forEach((a) => {
    const h = a.href || '';
    if (/linkedin\.com\/company\//i.test(h) && !socials.linkedin) socials.linkedin = h.split('?')[0];
    if (/(twitter|x)\.com\/[a-zA-Z0-9_]+/i.test(h) && !/share|intent/i.test(h) && !socials.x) socials.x = h.split('?')[0];
    if (/github\.com\/[a-zA-Z0-9_-]+/i.test(h) && !socials.github) socials.github = h.split('?')[0];
  });

  return {
    url: location.href,
    seoScore: score,
    titleLength: title.length,
    metaDescLength: metaDesc.length,
    h1Count,
    h2Count,
    totalImages: imgs.length,
    imagesMissingAlt,
    hasCanonical: Boolean(canonical),
    schemaTypes: Array.from(schemaTypes),
    issues,
    techStack,
    emails: Array.from(emails).slice(0, 10),
    socials,
  };
}

let lastData = null;

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

document.getElementById('copyJsonBtn').addEventListener('click', () => {
  if (!lastData) return;
  navigator.clipboard.writeText(JSON.stringify(lastData, null, 2));
  document.getElementById('copyJsonBtn').textContent = 'Copied ✓';
  setTimeout(() => { document.getElementById('copyJsonBtn').textContent = 'Copy Full JSON'; }, 1500);
});

(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !/^https?:/i.test(tab.url || '')) {
    document.getElementById('scoreBadge').textContent = 'N/A';
    document.getElementById('seoMetrics').textContent = 'Open any http(s) website to inspect.';
    return;
  }

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: analyzeCurrentPage,
  });

  lastData = result;
  const badge = document.getElementById('scoreBadge');
  badge.textContent = `SEO ${result.seoScore}/100`;
  badge.classList.add(result.seoScore >= 85 ? 'score-high' : (result.seoScore >= 65 ? 'score-mid' : 'score-low'));

  document.getElementById('seoMetrics').innerHTML = `
    <div class="row"><span>Title Length</span><strong>${result.titleLength} chars</strong></div>
    <div class="row"><span>Meta Desc Length</span><strong>${result.metaDescLength} chars</strong></div>
    <div class="row"><span>Headings</span><strong>H1: ${result.h1Count} · H2: ${result.h2Count}</strong></div>
    <div class="row"><span>Images (No Alt)</span><strong>${result.totalImages} (${result.imagesMissingAlt} missing)</strong></div>
    <div class="row"><span>Canonical Tag</span><strong>${result.hasCanonical ? '✓ Present' : '✗ Missing'}</strong></div>
  `;

  document.getElementById('schemaList').innerHTML = result.schemaTypes.length
    ? result.schemaTypes.map((s) => `<span class="pill">${s}</span>`).join('')
    : '<span style="color:#94a3b8">None detected</span>';

  document.getElementById('issueList').innerHTML = result.issues.length
    ? result.issues.map((i) => `<div class="issue">• ${i}</div>`).join('')
    : '<div style="color:#4ade80">No major technical SEO issues found!</div>';

  document.getElementById('techList').innerHTML = result.techStack.length
    ? result.techStack.map((t) => `<span class="pill">${t}</span>`).join('')
    : '<span style="color:#94a3b8">No known SaaS/Shopify signatures detected</span>';

  const leadLines = [];
  if (result.emails.length) leadLines.push(`<div class="row"><span>Emails</span><strong>${result.emails.join(', ')}</strong></div>`);
  if (result.socials.linkedin) leadLines.push(`<div class="row"><span>LinkedIn</span><a style="color:#38bdf8" href="${result.socials.linkedin}" target="_blank">Profile</a></div>`);
  if (result.socials.x) leadLines.push(`<div class="row"><span>X / Twitter</span><a style="color:#38bdf8" href="${result.socials.x}" target="_blank">Profile</a></div>`);
  if (result.socials.github) leadLines.push(`<div class="row"><span>GitHub</span><a style="color:#38bdf8" href="${result.socials.github}" target="_blank">Profile</a></div>`);
  document.getElementById('leadList').innerHTML = leadLines.length
    ? leadLines.join('')
    : '<span style="color:#94a3b8">No direct emails/socials on this page. Try bulk enrichment below!</span>';
})();
