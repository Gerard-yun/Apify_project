import { Actor, log } from 'apify';

function cleanDomain(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try { return new URL(s).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return null; }
}

function extractRegistrar(entities = []) {
  for (const ent of entities) {
    if (Array.isArray(ent.roles) && ent.roles.includes('registrar')) {
      const vcard = ent.vcardArray?.[1] ?? [];
      const fn = vcard.find((x) => x[0] === 'fn');
      if (fn?.[3]) return String(fn[3]);
      if (ent.handle) return String(ent.handle);
    }
  }
  return null;
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { domains = ['apify.com', 'stripe.com', 'openai.com'] } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const list = Array.from(new Set((Array.isArray(domains) ? domains : []).map(cleanDomain).filter(Boolean)));
  const results = [];

  for (const domain of list) {
    try {
      const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
        redirect: 'follow',
        headers: { Accept: 'application/rdap+json, application/json', 'User-Agent': 'Domain-RDAP-MCP/1.0' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        results.push({ domain, found: false, httpStatus: res.status, registrar: null, createdDate: null, expirationDate: null, daysUntilExpiry: null, dnssecSigned: false, nameservers: [], statuses: [] });
        continue;
      }
      const d = await res.json();
      const events = d.events ?? [];
      const created = events.find((e) => e.eventAction === 'registration')?.eventDate ?? null;
      const updated = events.find((e) => e.eventAction === 'last changed')?.eventDate ?? null;
      const expires = events.find((e) => e.eventAction === 'expiration')?.eventDate ?? null;
      const daysUntilExpiry = expires ? Math.floor((Date.parse(expires) - Date.now()) / (86400 * 1000)) : null;

      results.push({
        domain: d.ldhName ? d.ldhName.toLowerCase() : domain,
        found: true,
        httpStatus: 200,
        registrar: extractRegistrar(d.entities),
        createdDate: created,
        updatedDate: updated,
        expirationDate: expires,
        daysUntilExpiry,
        dnssecSigned: Boolean(d.secureDNS?.delegationSigned),
        nameservers: (d.nameservers ?? []).map((n) => n.ldhName?.toLowerCase()).filter(Boolean),
        statuses: d.status ?? [],
        queriedAt: new Date().toISOString(),
      });
    } catch (err) {
      results.push({ domain, found: false, error: err.message });
    }
  }

  log.info(`Looked up RDAP data for ${results.length} domains.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'domain-looked-up', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { domainsLookedUp: results.length, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
