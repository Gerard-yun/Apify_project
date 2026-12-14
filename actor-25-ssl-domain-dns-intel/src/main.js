import dns from 'node:dns/promises';
import tls from 'node:tls';
import { Actor, log } from 'apify';

function cleanDomain(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try { return new URL(s).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return null; }
}

function inspectSsl(host) {
  return new Promise((resolve) => {
    const socket = tls.connect({ host, port: 443, servername: host, rejectUnauthorized: false, timeout: 10000 }, () => {
      try {
        const cert = socket.getPeerCertificate();
        const validTo = cert?.valid_to ? new Date(cert.valid_to) : null;
        const validFrom = cert?.valid_from ? new Date(cert.valid_from) : null;
        const daysRemaining = validTo ? Math.floor((validTo.getTime() - Date.now()) / (86400 * 1000)) : null;
        resolve({
          sslValid: socket.authorized || (daysRemaining !== null && daysRemaining > 0),
          sslIssuer: cert?.issuer?.O || cert?.issuer?.CN || null,
          sslSubject: cert?.subject?.CN || null,
          sslValidFrom: validFrom ? validFrom.toISOString() : null,
          sslValidTo: validTo ? validTo.toISOString() : null,
          sslDaysRemaining: daysRemaining,
          tlsProtocol: socket.getProtocol?.() || null,
        });
      } catch {
        resolve({ sslValid: false, sslIssuer: null, sslSubject: null, sslValidFrom: null, sslValidTo: null, sslDaysRemaining: null, tlsProtocol: null });
      } finally {
        socket.end();
      }
    });
    socket.on('error', () => resolve({ sslValid: false, sslIssuer: null, sslSubject: null, sslValidFrom: null, sslValidTo: null, sslDaysRemaining: null, tlsProtocol: null }));
    socket.on('timeout', () => { socket.destroy(); resolve({ sslValid: false, sslIssuer: null, sslSubject: null, sslValidFrom: null, sslValidTo: null, sslDaysRemaining: null, tlsProtocol: null }); });
  });
}

async function inspectHeaders(domain) {
  try {
    const res = await fetch(`https://${domain}`, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'User-Agent': 'Domain-Security-Auditor-MCP/1.0' } });
    const h = res.headers;
    return {
      httpStatus: res.status,
      serverHeader: h.get('server') || null,
      hasHsts: Boolean(h.get('strict-transport-security')),
      hasCsp: Boolean(h.get('content-security-policy')),
      hasXFrameOptions: Boolean(h.get('x-frame-options')),
      hasXContentTypeOptions: Boolean(h.get('x-content-type-options')),
      hasReferrerPolicy: Boolean(h.get('referrer-policy')),
    };
  } catch {
    return { httpStatus: 0, serverHeader: null, hasHsts: false, hasCsp: false, hasXFrameOptions: false, hasXContentTypeOptions: false, hasReferrerPolicy: false };
  }
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { domains = ['stripe.com', 'apify.com', 'github.com'] } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const list = Array.from(new Set((Array.isArray(domains) ? domains : []).map(cleanDomain).filter(Boolean)));
  const results = [];

  for (const domain of list) {
    const [aRecs, mxRecs, nsRecs, txtRecs, dmarcRecs, sslInfo, hdrInfo] = await Promise.all([
      dns.resolve4(domain).catch(() => []),
      dns.resolveMx(domain).then((r) => r.sort((a, b) => a.priority - b.priority).map((x) => x.exchange)).catch(() => []),
      dns.resolveNs(domain).catch(() => []),
      dns.resolveTxt(domain).then((r) => r.map((a) => a.join(''))).catch(() => []),
      dns.resolveTxt(`_dmarc.${domain}`).then((r) => r.map((a) => a.join(''))).catch(() => []),
      inspectSsl(domain),
      inspectHeaders(domain),
    ]);

    const hasSpf = txtRecs.some((t) => /v=spf1/i.test(t));
    const hasDmarc = dmarcRecs.some((t) => /v=DMARC1/i.test(t));

    let score = 0;
    if (sslInfo.sslValid) score += 25;
    if (sslInfo.sslDaysRemaining !== null && sslInfo.sslDaysRemaining > 14) score += 10;
    if (hasSpf) score += 15;
    if (hasDmarc) score += 15;
    if (hdrInfo.hasHsts) score += 12;
    if (hdrInfo.hasCsp) score += 10;
    if (hdrInfo.hasXFrameOptions) score += 7;
    if (hdrInfo.hasXContentTypeOptions) score += 6;

    results.push({
      domain,
      securityScore: score,
      ...sslInfo,
      ...hdrInfo,
      ipv4Addresses: aRecs.slice(0, 5),
      mxRecords: mxRecs.slice(0, 5),
      nsRecords: nsRecs.slice(0, 5),
      hasSpf,
      hasDmarc,
      auditedAt: new Date().toISOString(),
    });
  }

  log.info(`Audited ${results.length} domains.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'domain-audited', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { domainsAudited: results.length, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
