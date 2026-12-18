import dns from 'node:dns/promises';
import tls from 'node:tls';
import { Actor, log } from 'apify';

function cleanDomain(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try { return new URL(s).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return null; }
}

function scoreToGrade(score) {
  if (score >= 95) return 'A+';
  if (score >= 88) return 'A';
  if (score >= 80) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

function detectDnsProvider(nsRecords) {
  const j = nsRecords.join(' ').toLowerCase();
  if (/cloudflare\.com/.test(j)) return 'Cloudflare DNS';
  if (/awsdns/.test(j)) return 'AWS Route 53';
  if (/googledomains|ns-cloud-/.test(j)) return 'Google Cloud DNS';
  if (/nsone\.net/.test(j)) return 'IBM NS1';
  if (/domaincontrol\.com/.test(j)) return 'GoDaddy DNS';
  if (/registrar-servers\.com/.test(j)) return 'Namecheap DNS';
  if (/azure-dns/.test(j)) return 'Azure DNS';
  if (/dnsimple\.com/.test(j)) return 'DNSimple';
  if (/vercel-dns\.com/.test(j)) return 'Vercel DNS';
  if (/dynect\.net|oraclecloud/.test(j)) return 'Oracle Dyn';
  return nsRecords.length > 0 ? 'Other / Custom DNS' : 'Unknown';
}

function detectEmailProvider(mxRecords) {
  const j = mxRecords.join(' ').toLowerCase();
  if (/pphosted\.com|proofpoint/.test(j)) return 'Proofpoint';
  if (/mimecast\.com/.test(j)) return 'Mimecast';
  if (/google\.com|googlemail\.com|aspmx/.test(j)) return 'Google Workspace';
  if (/outlook\.com|protection\.outlook\.com/.test(j)) return 'Microsoft 365';
  if (/protonmail|proton\.me/.test(j)) return 'Proton Mail';
  if (/zoho\.com/.test(j)) return 'Zoho Mail';
  return mxRecords.length > 0 ? 'Custom MX' : 'None';
}

function inspectSsl(host) {
  return new Promise((resolve) => {
    const empty = {
      sslValid: false, sslIssuer: null, sslSubject: null, sslValidFrom: null, sslValidTo: null,
      sslDaysRemaining: null, sslExpiryStatus: 'INVALID', tlsProtocol: null, sslSanCount: 0,
    };
    const socket = tls.connect({ host, port: 443, servername: host, rejectUnauthorized: false, timeout: 10000 }, () => {
      try {
        const cert = socket.getPeerCertificate();
        const validTo = cert?.valid_to ? new Date(cert.valid_to) : null;
        const validFrom = cert?.valid_from ? new Date(cert.valid_from) : null;
        const daysRemaining = validTo ? Math.floor((validTo.getTime() - Date.now()) / (86400 * 1000)) : null;
        const sanStr = String(cert?.subjectaltname || '');
        const sanCount = sanStr ? sanStr.split(',').filter((s) => s.trim().startsWith('DNS:')).length : 0;
        let expiryStatus = 'INVALID';
        if (daysRemaining !== null) {
          if (daysRemaining <= 0) expiryStatus = 'EXPIRED';
          else if (daysRemaining <= 21) expiryStatus = 'EXPIRING_SOON';
          else expiryStatus = 'HEALTHY';
        }
        resolve({
          sslValid: socket.authorized || (daysRemaining !== null && daysRemaining > 0),
          sslIssuer: cert?.issuer?.O || cert?.issuer?.CN || null,
          sslSubject: cert?.subject?.CN || null,
          sslValidFrom: validFrom ? validFrom.toISOString() : null,
          sslValidTo: validTo ? validTo.toISOString() : null,
          sslDaysRemaining: daysRemaining,
          sslExpiryStatus: expiryStatus,
          tlsProtocol: socket.getProtocol?.() || null,
          sslSanCount: sanCount,
        });
      } catch {
        resolve(empty);
      } finally {
        socket.end();
      }
    });
    socket.on('error', () => resolve(empty));
    socket.on('timeout', () => { socket.destroy(); resolve(empty); });
  });
}

async function inspectHeaders(domain) {
  let redirectsHttpToHttps = false;
  try {
    const httpRes = await fetch(`http://${domain}`, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(6000),
      headers: { 'User-Agent': 'Domain-Security-Auditor-MCP/2.0' },
    });
    const loc = httpRes.headers.get('location') || '';
    if (httpRes.status >= 300 && httpRes.status < 400 && /^https:\/\//i.test(loc)) {
      redirectsHttpToHttps = true;
    }
  } catch {}

  try {
    const res = await fetch(`https://${domain}`, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      headers: { 'User-Agent': 'Domain-Security-Auditor-MCP/2.0' },
    });
    const h = res.headers;
    const hsts = h.get('strict-transport-security') || '';
    const poweredBy = h.get('x-powered-by') || null;
    return {
      httpStatus: res.status,
      redirectsHttpToHttps,
      serverHeader: h.get('server') || null,
      xPoweredBy: poweredBy,
      hasHsts: Boolean(hsts),
      hasHstsPreload: /preload/i.test(hsts),
      hasHstsSubdomains: /includesubdomains/i.test(hsts),
      hasCsp: Boolean(h.get('content-security-policy')),
      hasXFrameOptions: Boolean(h.get('x-frame-options')),
      hasXContentTypeOptions: Boolean(h.get('x-content-type-options')),
      hasReferrerPolicy: Boolean(h.get('referrer-policy')),
      hasPermissionsPolicy: Boolean(h.get('permissions-policy')),
      hasCoop: Boolean(h.get('cross-origin-opener-policy')),
    };
  } catch {
    return {
      httpStatus: 0, redirectsHttpToHttps, serverHeader: null, xPoweredBy: null,
      hasHsts: false, hasHstsPreload: false, hasHstsSubdomains: false, hasCsp: false,
      hasXFrameOptions: false, hasXContentTypeOptions: false, hasReferrerPolicy: false,
      hasPermissionsPolicy: false, hasCoop: false,
    };
  }
}

async function probeDkimSelectors(domain) {
  const selectors = ['google', 'selector1', 'selector2', 'default', 'k1'];
  const found = [];
  await Promise.all(
    selectors.map(async (sel) => {
      try {
        const recs = await dns.resolveTxt(`${sel}._domainkey.${domain}`);
        if (recs.some((a) => /v=DKIM1|k=rsa|p=/i.test(a.join('')))) found.push(sel);
      } catch {}
    })
  );
  return found.sort();
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { domains = ['stripe.com', 'apify.com', 'github.com'], checkDkimSelectors = true } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const list = Array.from(new Set((Array.isArray(domains) ? domains : []).map(cleanDomain).filter(Boolean)));
  const results = [];

  // Process in parallel batches of 5
  for (let i = 0; i < list.length; i += 5) {
    const batch = list.slice(i, i + 5);
    const batchOut = await Promise.all(
      batch.map(async (domain) => {
        const [aRecs, aaaaRecs, mxRecs, nsRecs, caaRecs, txtRecs, dmarcRecs, dkimSelectors, sslInfo, hdrInfo] = await Promise.all([
          dns.resolve4(domain).catch(() => []),
          dns.resolve6(domain).catch(() => []),
          dns.resolveMx(domain).then((r) => r.sort((a, b) => a.priority - b.priority).map((x) => x.exchange)).catch(() => []),
          dns.resolveNs(domain).catch(() => []),
          dns.resolveCaa(domain).then((r) => r.map((x) => `${x.issue || x.issuewild || x.iodef || ''}`).filter(Boolean)).catch(() => []),
          dns.resolveTxt(domain).then((r) => r.map((a) => a.join(''))).catch(() => []),
          dns.resolveTxt(`_dmarc.${domain}`).then((r) => r.map((a) => a.join(''))).catch(() => []),
          checkDkimSelectors ? probeDkimSelectors(domain) : Promise.resolve([]),
          inspectSsl(domain),
          inspectHeaders(domain),
        ]);

        const spfRec = txtRecs.find((t) => /v=spf1/i.test(t)) || null;
        const hasSpf = Boolean(spfRec);
        const dmarcRec = dmarcRecs.find((t) => /v=DMARC1/i.test(t)) || null;
        const hasDmarc = Boolean(dmarcRec);
        const dmarcPolicyMatch = dmarcRec ? dmarcRec.match(/\bp=(reject|quarantine|none)\b/i) : null;
        const dmarcPolicy = dmarcPolicyMatch ? dmarcPolicyMatch[1].toLowerCase() : 'none';
        const hasCaa = caaRecs.length > 0;

        const criticalFindings = [];
        const warningFindings = [];
        const remediationSteps = [];
        let score = 0;

        if (sslInfo.sslValid) score += 20;
        else { criticalFindings.push('Invalid or missing TLS/SSL certificate'); remediationSteps.push('Install a valid TLS certificate (e.g., Let’s Encrypt or Cloudflare Universal SSL)'); }

        if (sslInfo.sslDaysRemaining !== null && sslInfo.sslDaysRemaining > 21) score += 10;
        else if (sslInfo.sslDaysRemaining !== null && sslInfo.sslDaysRemaining > 0) {
          score += 5;
          warningFindings.push(`SSL certificate expires in ${sslInfo.sslDaysRemaining} days`);
          remediationSteps.push('Renew TLS certificate immediately or enable auto-renewal');
        }

        if (sslInfo.tlsProtocol === 'TLSv1.3' || sslInfo.tlsProtocol === 'TLSv1.2') score += 5;
        else if (sslInfo.tlsProtocol) warningFindings.push(`Outdated TLS protocol (${sslInfo.tlsProtocol})`);

        if (hdrInfo.redirectsHttpToHttps) score += 5;
        else warningFindings.push('HTTP (port 80) does not 301/302 redirect to HTTPS');

        if (hasSpf) score += 12;
        else { criticalFindings.push('Missing SPF DNS record (email spoofing risk)'); remediationSteps.push('Add a TXT SPF record (e.g., v=spf1 include:_spf.google.com ~all)'); }

        if (hasDmarc) {
          score += dmarcPolicy === 'reject' || dmarcPolicy === 'quarantine' ? 13 : 8;
          if (dmarcPolicy === 'none') {
            warningFindings.push('DMARC policy is monitoring-only (p=none)');
            remediationSteps.push('Upgrade _dmarc TXT record from p=none to p=quarantine or p=reject');
          }
        } else {
          criticalFindings.push('Missing DMARC DNS record');
          remediationSteps.push('Publish a _dmarc TXT record with p=quarantine or p=reject');
        }

        if (hasCaa) score += 5;
        else warningFindings.push('Missing DNS CAA record (any CA can issue certificates)');

        if (hdrInfo.hasHsts) score += 10;
        else { warningFindings.push('Missing Strict-Transport-Security (HSTS) header'); remediationSteps.push('Add Strict-Transport-Security: max-age=31536000; includeSubDomains'); }

        if (hdrInfo.hasCsp) score += 8;
        else warningFindings.push('Missing Content-Security-Policy (CSP) header');

        if (hdrInfo.hasXFrameOptions) score += 5;
        else warningFindings.push('Missing X-Frame-Options header (clickjacking risk)');

        if (hdrInfo.hasXContentTypeOptions) score += 4;
        else warningFindings.push('Missing X-Content-Type-Options: nosniff header');

        if (hdrInfo.hasReferrerPolicy || hdrInfo.hasPermissionsPolicy) score += 3;
        if (hdrInfo.xPoweredBy) warningFindings.push(`Technology version leak via X-Powered-By: ${hdrInfo.xPoweredBy}`);

        const finalScore = Math.min(100, score);

        return {
          domain,
          securityScore: finalScore,
          securityGrade: scoreToGrade(finalScore),
          ...sslInfo,
          ...hdrInfo,
          dnsProvider: detectDnsProvider(nsRecs),
          emailProvider: detectEmailProvider(mxRecs),
          ipv4Addresses: aRecs.slice(0, 5),
          ipv6Enabled: aaaaRecs.length > 0,
          mxRecords: mxRecs.slice(0, 5),
          nsRecords: nsRecs.slice(0, 5),
          hasCaa,
          caaRecords: caaRecs.slice(0, 5),
          hasSpf,
          hasDmarc,
          dmarcPolicy,
          dkimSelectorsFound: dkimSelectors,
          criticalFindingsCount: criticalFindings.length,
          warningFindingsCount: warningFindings.length,
          criticalFindings,
          warningFindings,
          remediationSteps,
          auditedAt: new Date().toISOString(),
        };
      })
    );
    results.push(...batchOut);
  }

  log.info(`Audited ${results.length} domains.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'domain-audited', count: results.length }); } catch {}
  }

  const avgScore = results.length > 0 ? Math.round(results.reduce((s, r) => s + r.securityScore, 0) / results.length) : 0;
  await Actor.setValue('SUMMARY', {
    domainsAudited: results.length,
    avgSecurityScore: avgScore,
    avgSecurityGrade: scoreToGrade(avgScore),
    expiringOrInvalidSslCount: results.filter((r) => r.sslExpiryStatus !== 'HEALTHY').length,
    missingDmarcCount: results.filter((r) => !r.hasDmarc).length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
