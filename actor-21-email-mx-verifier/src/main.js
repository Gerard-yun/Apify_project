import dns from 'node:dns/promises';
import { Actor, log } from 'apify';

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', '10minutemail.com', 'temp-mail.org', 'tempmail.com',
  'yopmail.com', 'sharklasers.com', 'trashmail.com', 'throwawaymail.com', 'getnada.com',
  'dispostable.com', 'maildrop.cc', 'fakeinbox.com', 'mintemail.com', 'mohmal.com',
]);

const FREE_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com',
  'aol.com', 'protonmail.com', 'proton.me', 'naver.com', 'daum.net', 'hanmail.net',
]);

const ROLE_PREFIXES = new Set([
  'info', 'sales', 'support', 'hello', 'contact', 'admin', 'help', 'billing',
  'hr', 'careers', 'jobs', 'press', 'media', 'marketing', 'team', 'office', 'noreply', 'no-reply',
]);

function detectProvider(mxHosts) {
  const joined = mxHosts.join(' ').toLowerCase();
  if (/google\.com|googlemail\.com|aspmx\.l\.google/.test(joined)) return 'Google Workspace';
  if (/outlook\.com|protection\.outlook\.com|mail\.eo\.outlook/.test(joined)) return 'Microsoft 365';
  if (/zoho\.com|zoho\.eu/.test(joined)) return 'Zoho Mail';
  if (/protonmail\.ch|proton\.me/.test(joined)) return 'Proton Mail';
  if (/mimecast\.com/.test(joined)) return 'Mimecast';
  if (/pphosted\.com|proofpoint/.test(joined)) return 'Proofpoint';
  if (/yahoodns\.net/.test(joined)) return 'Yahoo';
  if (/fastmail\.com|messagingengine\.com/.test(joined)) return 'Fastmail';
  if (/icloud\.com|mail\.icloud/.test(joined)) return 'iCloud';
  if (/amazonaws\.com|amazonses/.test(joined)) return 'Amazon SES / WorkMail';
  return mxHosts.length > 0 ? 'Custom / Other' : 'None';
}

const domainCache = new Map();

async function inspectDomain(domain, checkSpfDmarc) {
  if (domainCache.has(domain)) return domainCache.get(domain);
  let mxHosts = [];
  try {
    const recs = await dns.resolveMx(domain);
    mxHosts = recs.sort((a, b) => a.priority - b.priority).map((r) => r.exchange.toLowerCase());
  } catch {}

  let hasSpf = false;
  let hasDmarc = false;
  if (checkSpfDmarc && mxHosts.length > 0) {
    try {
      const txts = await dns.resolveTxt(domain);
      hasSpf = txts.some((arr) => /v=spf1/i.test(arr.join('')));
    } catch {}
    try {
      const dmarcs = await dns.resolveTxt(`_dmarc.${domain}`);
      hasDmarc = dmarcs.some((arr) => /v=DMARC1/i.test(arr.join('')));
    } catch {}
  }

  const info = { hasMx: mxHosts.length > 0, mxHosts: mxHosts.slice(0, 5), provider: detectProvider(mxHosts), hasSpf, hasDmarc };
  domainCache.set(domain, info);
  return info;
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { emails = ['hello@apify.com', 'support@stripe.com', 'test@mailinator.com'], checkSpfDmarc = true } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const list = Array.from(new Set((Array.isArray(emails) ? emails : []).map((e) => String(e || '').trim().toLowerCase()).filter(Boolean)));
  const results = [];

  for (const email of list) {
    const syntaxValid = EMAIL_RE.test(email);
    const [localPart = '', domain = ''] = email.split('@');
    const isDisposable = DISPOSABLE_DOMAINS.has(domain);
    const isFreeProvider = FREE_DOMAINS.has(domain);
    const isRoleAccount = ROLE_PREFIXES.has(localPart);

    let domInfo = { hasMx: false, mxHosts: [], provider: 'None', hasSpf: false, hasDmarc: false };
    if (syntaxValid && domain) {
      domInfo = await inspectDomain(domain, checkSpfDmarc);
    }

    let status = 'VALID';
    let score = 100;
    if (!syntaxValid) { status = 'INVALID_SYNTAX'; score = 0; }
    else if (isDisposable) { status = 'DISPOSABLE'; score = 10; }
    else if (!domInfo.hasMx) { status = 'NO_MX_RECORD'; score = 15; }
    else {
      if (isRoleAccount) score -= 15;
      if (isFreeProvider) score -= 10;
      if (checkSpfDmarc && !domInfo.hasSpf) score -= 10;
      if (checkSpfDmarc && !domInfo.hasDmarc) score -= 5;
      if (score < 70) status = 'RISKY';
    }

    results.push({
      email,
      status,
      deliverabilityScore: Math.max(0, score),
      syntaxValid,
      domain,
      hasMx: domInfo.hasMx,
      provider: domInfo.provider,
      mxHosts: domInfo.mxHosts,
      isDisposable,
      isFreeProvider,
      isRoleAccount,
      hasSpf: domInfo.hasSpf,
      hasDmarc: domInfo.hasDmarc,
      verifiedAt: new Date().toISOString(),
    });
  }

  log.info(`Verified ${results.length} email addresses.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'email-verified', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', {
    totalVerified: results.length,
    validCount: results.filter((r) => r.status === 'VALID').length,
    riskyCount: results.filter((r) => r.status === 'RISKY').length,
    invalidCount: results.filter((r) => !['VALID', 'RISKY'].includes(r.status)).length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
