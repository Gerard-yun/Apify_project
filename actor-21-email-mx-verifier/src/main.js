import dns from 'node:dns/promises';
import { Actor, log } from 'apify';

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', '10minutemail.com',
  '10minutemail.net', 'temp-mail.org', 'tempmail.com', 'tempmail.net', 'yopmail.com', 'yopmail.fr',
  'sharklasers.com', 'trashmail.com', 'trashmail.me', 'throwawaymail.com', 'getnada.com', 'nada.email',
  'dispostable.com', 'maildrop.cc', 'fakeinbox.com', 'mintemail.com', 'mohmal.com', 'burnermail.io',
  'mailnesia.com', 'mytemp.email', 'tempail.com', 'tempr.email', 'discard.email', 'emailondeck.com',
  'guerrillamailblock.com', 'pokemail.net', 'spam4.me', 'grr.la', 'mailcatch.com', 'spamgourmet.com',
  'mailnull.com', 'e4ward.com', 'getairmail.com', 'harakirimail.com', 'jetable.org', 'mailexpire.com',
  'mailmetrash.com', 'mt2015.com', 'nada.ltd', 'proxymail.eu', 'rcpt.at', 'sogetthis.com',
  'spambog.com', 'spambox.us', 'tempinbox.com', 'tempmailaddress.com', 'tmpmail.org', 'tmpmail.net',
  'wegwerfmail.de', 'wegwerfmail.net', 'zippymail.info', 'inboxbear.com', 'crazymailing.com',
  'dropmail.me', 'emailfake.com', 'fakemailgenerator.com', 'generator.email', 'guerrillamail.biz',
  'instantemailaddress.com', 'luxusmail.org', 'mail-temporaire.fr', 'mailinator.net', 'mailinator2.com',
  'moakt.com', 'moakt.ws', 'owlymail.com', 'sharklasers.com', 'tmail.ws', 'trashmail.net',
]);

const FREE_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.uk', 'yahoo.co.jp', 'outlook.com',
  'hotmail.com', 'hotmail.co.uk', 'live.com', 'msn.com', 'icloud.com', 'me.com', 'mac.com',
  'aol.com', 'protonmail.com', 'proton.me', 'pm.me', 'gmx.com', 'gmx.de', 'mail.com',
  'zoho.com', 'yandex.com', 'yandex.ru', 'naver.com', 'daum.net', 'hanmail.net', 'qq.com', '163.com',
]);

const TYPO_MAP = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'icoud.com': 'icloud.com',
  'iclould.com': 'icloud.com',
};

const ROLE_PREFIXES = new Set([
  'info', 'sales', 'support', 'hello', 'hi', 'contact', 'admin', 'administrator', 'help',
  'billing', 'accounts', 'accounting', 'hr', 'careers', 'jobs', 'recruiting', 'press', 'media',
  'marketing', 'team', 'office', 'noreply', 'no-reply', 'donotreply', 'security', 'privacy',
  'legal', 'abuse', 'postmaster', 'webmaster', 'hostmaster', 'ops', 'devops', 'feedback',
]);

function detectProvider(mxHosts) {
  const joined = mxHosts.join(' ').toLowerCase();
  if (/pphosted\.com|proofpoint/.test(joined)) return { provider: 'Proofpoint', isEnterpriseGateway: true };
  if (/mimecast\.com/.test(joined)) return { provider: 'Mimecast', isEnterpriseGateway: true };
  if (/barracudanetworks\.com/.test(joined)) return { provider: 'Barracuda', isEnterpriseGateway: true };
  if (/iphmx\.com|ironport/.test(joined)) return { provider: 'Cisco IronPort', isEnterpriseGateway: true };
  if (/google\.com|googlemail\.com|aspmx\.l\.google/.test(joined)) return { provider: 'Google Workspace', isEnterpriseGateway: false };
  if (/outlook\.com|protection\.outlook\.com|mail\.eo\.outlook/.test(joined)) return { provider: 'Microsoft 365', isEnterpriseGateway: false };
  if (/zoho\.com|zoho\.eu/.test(joined)) return { provider: 'Zoho Mail', isEnterpriseGateway: false };
  if (/protonmail\.ch|proton\.me/.test(joined)) return { provider: 'Proton Mail', isEnterpriseGateway: false };
  if (/yahoodns\.net/.test(joined)) return { provider: 'Yahoo Mail', isEnterpriseGateway: false };
  if (/fastmail\.com|messagingengine\.com/.test(joined)) return { provider: 'Fastmail', isEnterpriseGateway: false };
  if (/icloud\.com|mail\.icloud\.com/.test(joined)) return { provider: 'iCloud Mail', isEnterpriseGateway: false };
  if (/amazonaws\.com|amazonses/.test(joined)) return { provider: 'Amazon SES / WorkMail', isEnterpriseGateway: false };
  if (/secureserver\.net/.test(joined)) return { provider: 'GoDaddy Workspace', isEnterpriseGateway: false };
  if (/registrar-servers\.com|privateemail\.com/.test(joined)) return { provider: 'Namecheap Private Email', isEnterpriseGateway: false };
  return { provider: mxHosts.length > 0 ? 'Custom / Self-Hosted MX' : 'None', isEnterpriseGateway: false };
}

const domainCache = new Map();

async function inspectDomain(domain, checkSpfDmarc) {
  if (domainCache.has(domain)) return domainCache.get(domain);

  let mxHosts = [];
  try {
    const recs = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error('MX timeout')), 4500)),
    ]);
    mxHosts = recs.sort((a, b) => a.priority - b.priority).map((r) => r.exchange.toLowerCase());
  } catch {}

  let hasSpf = false;
  let spfStrictness = 'none';
  let hasDmarc = false;
  let dmarcPolicy = 'none';

  if (checkSpfDmarc && mxHosts.length > 0) {
    try {
      const txts = await Promise.race([
        dns.resolveTxt(domain),
        new Promise((_, reject) => setTimeout(() => reject(new Error('TXT timeout')), 3500)),
      ]);
      const spfRec = txts.map((arr) => arr.join('')).find((t) => /v=spf1/i.test(t));
      if (spfRec) {
        hasSpf = true;
        if (/\s-all\b/i.test(spfRec)) spfStrictness = 'hardfail (-all)';
        else if (/\s~all\b/i.test(spfRec)) spfStrictness = 'softfail (~all)';
        else if (/\s\?all\b/i.test(spfRec)) spfStrictness = 'neutral (?all)';
        else spfStrictness = 'present';
      }
    } catch {}

    try {
      const dmarcs = await Promise.race([
        dns.resolveTxt(`_dmarc.${domain}`),
        new Promise((_, reject) => setTimeout(() => reject(new Error('DMARC timeout')), 3500)),
      ]);
      const dmarcRec = dmarcs.map((arr) => arr.join('')).find((t) => /v=DMARC1/i.test(t));
      if (dmarcRec) {
        hasDmarc = true;
        const pMatch = dmarcRec.match(/\bp=(reject|quarantine|none)\b/i);
        dmarcPolicy = pMatch ? pMatch[1].toLowerCase() : 'none';
      }
    } catch {}
  }

  const { provider, isEnterpriseGateway } = detectProvider(mxHosts);
  const info = {
    hasMx: mxHosts.length > 0,
    mxHosts: mxHosts.slice(0, 5),
    provider,
    isEnterpriseGateway,
    hasSpf,
    spfStrictness,
    hasDmarc,
    dmarcPolicy,
  };
  domainCache.set(domain, info);
  return info;
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    emails = ['hello@apify.com', 'support@stripe.com', 'test@mailinator.com'],
    checkSpfDmarc = true,
    excludeDisposable = false,
    onlySafeToSend = false,
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const list = Array.from(
    new Set((Array.isArray(emails) ? emails : []).map((e) => String(e || '').trim().toLowerCase()).filter(Boolean))
  );

  // Process in parallel batches of 20 for high throughput
  const allResults = [];
  const batchSize = 20;
  for (let i = 0; i < list.length; i += batchSize) {
    const batch = list.slice(i, i + batchSize);
    const batchOut = await Promise.all(
      batch.map(async (email) => {
        const syntaxValid = EMAIL_RE.test(email);
        const [localPart = '', domain = ''] = email.split('@');
        const didYouMean = TYPO_MAP[domain] ? `${localPart}@${TYPO_MAP[domain]}` : null;
        const isDisposable = DISPOSABLE_DOMAINS.has(domain) || /temp-?mail|trash-?mail|throwaway|guerrilla/i.test(domain);
        const isFreeProvider = FREE_DOMAINS.has(domain);
        const isRoleAccount = ROLE_PREFIXES.has(localPart);
        const isB2B = syntaxValid && !isFreeProvider && !isDisposable;

        let domInfo = {
          hasMx: false,
          mxHosts: [],
          provider: 'None',
          isEnterpriseGateway: false,
          hasSpf: false,
          spfStrictness: 'none',
          hasDmarc: false,
          dmarcPolicy: 'none',
        };
        if (syntaxValid && domain) {
          domInfo = await inspectDomain(domain, checkSpfDmarc);
        }

        const riskReasons = [];
        let status = 'VALID';
        let score = 100;

        if (!syntaxValid) {
          status = 'INVALID_SYNTAX';
          score = 0;
          riskReasons.push('Malformed email syntax');
        } else if (didYouMean) {
          status = 'TYPO_SUSPECTED';
          score = 20;
          riskReasons.push(`Likely domain typo (did you mean ${didYouMean}?)`);
        } else if (isDisposable) {
          status = 'DISPOSABLE';
          score = 5;
          riskReasons.push('Known disposable/burner email domain');
        } else if (!domInfo.hasMx) {
          status = 'NO_MX_RECORD';
          score = 10;
          riskReasons.push('Domain has no DNS MX mail servers');
        } else {
          if (isRoleAccount) { score -= 15; riskReasons.push('Role-based mailbox (higher spam-trap/unsubscribe risk)'); }
          if (isFreeProvider) { score -= 10; riskReasons.push('Consumer free webmail provider (non-B2B)'); }
          if (checkSpfDmarc && !domInfo.hasSpf) { score -= 10; riskReasons.push('Domain missing SPF record'); }
          if (checkSpfDmarc && !domInfo.hasDmarc) { score -= 5; riskReasons.push('Domain missing DMARC record'); }
          if (score < 70) status = 'RISKY';
        }

        const finalScore = Math.max(0, score);
        const recommendation = status === 'VALID' && finalScore >= 80
          ? 'SAFE_TO_SEND'
          : (status === 'VALID' || status === 'RISKY' ? 'CAUTION' : 'DO_NOT_SEND');

        return {
          email,
          status,
          recommendation,
          deliverabilityScore: finalScore,
          syntaxValid,
          didYouMean,
          domain,
          isB2B,
          hasMx: domInfo.hasMx,
          provider: domInfo.provider,
          isEnterpriseGateway: domInfo.isEnterpriseGateway,
          mxHosts: domInfo.mxHosts,
          isDisposable,
          isFreeProvider,
          isRoleAccount,
          hasSpf: domInfo.hasSpf,
          spfStrictness: domInfo.spfStrictness,
          hasDmarc: domInfo.hasDmarc,
          dmarcPolicy: domInfo.dmarcPolicy,
          riskReasons,
          verifiedAt: new Date().toISOString(),
        };
      })
    );
    allResults.push(...batchOut);
  }

  let output = allResults;
  if (excludeDisposable) output = output.filter((r) => !r.isDisposable);
  if (onlySafeToSend) output = output.filter((r) => r.recommendation === 'SAFE_TO_SEND');

  log.info(`Verified ${allResults.length} email addresses (returning ${output.length}).`);
  if (output.length > 0) {
    await Actor.pushData(output);
    try { await Actor.charge({ eventName: 'email-verified', count: allResults.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', {
    totalVerified: allResults.length,
    returnedCount: output.length,
    safeToSendCount: allResults.filter((r) => r.recommendation === 'SAFE_TO_SEND').length,
    cautionCount: allResults.filter((r) => r.recommendation === 'CAUTION').length,
    doNotSendCount: allResults.filter((r) => r.recommendation === 'DO_NOT_SEND').length,
    b2bCount: allResults.filter((r) => r.isB2B).length,
    disposableCount: allResults.filter((r) => r.isDisposable).length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
