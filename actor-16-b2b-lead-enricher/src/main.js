import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';
import {
  classifyEmails,
  computeLeadScore,
  extractSignalsFromHtml,
  normalizeDomainInput,
  resolveDomainDnsIntel,
} from './enricher.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    domains = ['stripe.com', 'linear.app', 'apify.com'],
    crawlContactPages = true,
    verifyDnsEmailIntel = true,
    minLeadScore = 0,
    maxConcurrency = 10,
    proxyConfiguration: proxyInput = { useApifyProxy: true },
  } = input;

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start skipped', { message: err.message });
  }

  const normalized = [];
  const seen = new Set();
  for (const raw of (Array.isArray(domains) ? domains : [])) {
    const item = normalizeDomainInput(raw);
    if (item && !seen.has(item.domain)) {
      seen.add(item.domain);
      normalized.push(item);
    }
  }

  const store = new Map();
  for (const item of normalized) {
    store.set(item.domain, {
      domain: item.domain,
      url: item.startUrl,
      companyTitle: null,
      legalName: null,
      metaDescription: null,
      logoUrl: null,
      hqAddress: null,
      foundingDate: null,
      emails: new Set(),
      phones: new Set(),
      linkedinUrl: null,
      twitterUrl: null,
      githubUrl: null,
      youtubeUrl: null,
      instagramUrl: null,
      crunchbaseUrl: null,
      facebookUrl: null,
      tiktokUrl: null,
      threadsUrl: null,
      discordUrl: null,
      telegramUrl: null,
      whatsappUrl: null,
      techStack: new Set(),
      techByCategory: {},
      enterpriseSignals: new Set(),
      hasPricingPage: false,
      pricingUrl: null,
      isHiring: false,
      atsProvider: null,
      careersUrl: null,
      hasValidMx: false,
      emailProvider: null,
      mxRecords: [],
      hasSpf: false,
      hasDmarc: false,
      pagesCrawled: 0,
      status: 'FAILED',
      error: null,
    });
  }

  // Run live DNS MX/SPF/DMARC intelligence in parallel batches
  if (verifyDnsEmailIntel && normalized.length > 0) {
    await Promise.all(
      normalized.map(async (item) => {
        const rec = store.get(item.domain);
        const dnsIntel = await resolveDomainDnsIntel(item.domain);
        if (rec) {
          rec.hasValidMx = dnsIntel.hasValidMx;
          rec.emailProvider = dnsIntel.emailProvider;
          rec.mxRecords = dnsIntel.mxRecords;
          rec.hasSpf = dnsIntel.hasSpf;
          rec.hasDmarc = dnsIntel.hasDmarc;
        }
      })
    );
  }

  let proxyConfiguration;
  try {
    proxyConfiguration = await Actor.createProxyConfiguration(proxyInput);
  } catch (err) {
    log.warning('Proxy config unavailable, falling back to direct HTTP', { message: err.message });
  }

  const crawler = new CheerioCrawler({
    proxyConfiguration,
    maxConcurrency: Math.max(1, Math.min(Number(maxConcurrency) || 10, 30)),
    requestHandlerTimeoutSecs: 25,
    maxRequestRetries: 2,
    async requestHandler({ request, $, body, crawler: c }) {
      const { domain, isRoot } = request.userData;
      const rec = store.get(domain);
      if (!rec) return;

      const html = typeof body === 'string' ? body : body.toString('utf8');
      const sig = extractSignalsFromHtml(html, $, request.loadedUrl || request.url);

      rec.pagesCrawled += 1;
      rec.status = 'OK';
      if (isRoot) {
        rec.companyTitle = sig.title;
        rec.metaDescription = sig.metaDescription;
        rec.url = request.loadedUrl || request.url;
      }

      if (sig.jsonLd) {
        rec.legalName = rec.legalName || sig.jsonLd.legalName || null;
        rec.logoUrl = rec.logoUrl || sig.jsonLd.logoUrl || null;
        rec.hqAddress = rec.hqAddress || sig.jsonLd.hqAddress || null;
        rec.foundingDate = rec.foundingDate || sig.jsonLd.foundingDate || null;
      }

      for (const e of sig.emails) rec.emails.add(e);
      for (const p of sig.phones) rec.phones.add(p);
      for (const t of sig.techStack) rec.techStack.add(t);
      for (const s of sig.enterpriseSignals) rec.enterpriseSignals.add(s);

      for (const [cat, items] of Object.entries(sig.techByCategory)) {
        if (!rec.techByCategory[cat]) rec.techByCategory[cat] = new Set();
        for (const item of items) rec.techByCategory[cat].add(item);
      }

      rec.linkedinUrl = rec.linkedinUrl || sig.socials.linkedinUrl || null;
      rec.twitterUrl = rec.twitterUrl || sig.socials.twitterUrl || null;
      rec.githubUrl = rec.githubUrl || sig.socials.githubUrl || null;
      rec.youtubeUrl = rec.youtubeUrl || sig.socials.youtubeUrl || null;
      rec.instagramUrl = rec.instagramUrl || sig.socials.instagramUrl || null;
      rec.crunchbaseUrl = rec.crunchbaseUrl || sig.socials.crunchbaseUrl || null;
      rec.facebookUrl = rec.facebookUrl || sig.socials.facebookUrl || null;
      rec.tiktokUrl = rec.tiktokUrl || sig.socials.tiktokUrl || null;
      rec.threadsUrl = rec.threadsUrl || sig.socials.threadsUrl || null;
      rec.discordUrl = rec.discordUrl || sig.socials.discordUrl || null;
      rec.telegramUrl = rec.telegramUrl || sig.socials.telegramUrl || null;
      rec.whatsappUrl = rec.whatsappUrl || sig.socials.whatsappUrl || null;

      if (sig.pricingUrl) {
        rec.hasPricingPage = true;
        rec.pricingUrl = rec.pricingUrl || sig.pricingUrl;
      }
      if (sig.atsProvider) {
        rec.atsProvider = sig.atsProvider;
        rec.isHiring = true;
      }
      if (sig.careersUrl) {
        rec.careersUrl = rec.careersUrl || sig.careersUrl;
        rec.isHiring = true;
      }

      if (isRoot && crawlContactPages && sig.subpages.length > 0) {
        await c.addRequests(
          sig.subpages.map((u) => ({
            url: u,
            userData: { domain, isRoot: false },
          }))
        );
      }
    },
    failedRequestHandler({ request }, error) {
      const { domain, isRoot } = request.userData;
      const rec = store.get(domain);
      if (rec && isRoot && rec.status !== 'OK') {
        rec.error = error?.message || 'Request failed';
      }
    },
  });

  await crawler.run(
    normalized.map((item) => ({
      url: item.startUrl,
      userData: { domain: item.domain, isRoot: true },
    }))
  );

  const minScore = Math.max(0, Math.min(Number(minLeadScore) || 0, 100));

  const allOutput = Array.from(store.values()).map((r) => {
    const emailList = Array.from(r.emails).slice(0, 20);
    const { salesEmails, supportEmails, personalEmails } = classifyEmails(emailList);
    const techCategories = {};
    for (const [cat, set] of Object.entries(r.techByCategory)) {
      techCategories[cat] = Array.from(set).sort();
    }

    const row = {
      domain: r.domain,
      url: r.url,
      companyTitle: r.companyTitle,
      legalName: r.legalName,
      metaDescription: r.metaDescription,
      logoUrl: r.logoUrl,
      hqAddress: r.hqAddress,
      foundingDate: r.foundingDate,
      leadScore: 0,
      emails: emailList,
      salesEmails,
      personalEmails,
      supportEmails,
      phones: Array.from(r.phones).slice(0, 5),
      hasValidMx: r.hasValidMx,
      emailProvider: r.emailProvider,
      hasSpf: r.hasSpf,
      hasDmarc: r.hasDmarc,
      mxRecords: r.mxRecords,
      linkedinUrl: r.linkedinUrl,
      twitterUrl: r.twitterUrl,
      githubUrl: r.githubUrl,
      crunchbaseUrl: r.crunchbaseUrl,
      youtubeUrl: r.youtubeUrl,
      instagramUrl: r.instagramUrl,
      facebookUrl: r.facebookUrl,
      tiktokUrl: r.tiktokUrl,
      threadsUrl: r.threadsUrl,
      discordUrl: r.discordUrl,
      telegramUrl: r.telegramUrl,
      whatsappUrl: r.whatsappUrl,
      techStackCount: r.techStack.size,
      techStack: Array.from(r.techStack).sort(),
      techByCategory: techCategories,
      enterpriseSignals: Array.from(r.enterpriseSignals).sort(),
      hasPricingPage: r.hasPricingPage,
      pricingUrl: r.pricingUrl,
      isHiring: r.isHiring,
      atsProvider: r.atsProvider,
      careersUrl: r.careersUrl,
      pagesCrawled: r.pagesCrawled,
      status: r.status,
      error: r.error,
      enrichedAt: new Date().toISOString(),
    };
    row.leadScore = computeLeadScore(row);
    return row;
  });

  const output = allOutput.filter((o) => o.leadScore >= minScore);
  const okCount = output.filter((o) => o.status === 'OK').length;
  log.info(`Enriched ${okCount}/${allOutput.length} B2B domains (returning ${output.length} with leadScore >= ${minScore}).`);

  if (output.length > 0) {
    await Actor.pushData(output);
    if (okCount > 0) {
      try {
        await Actor.charge({ eventName: 'domain-enriched', count: okCount });
      } catch (err) {
        log.debug('PPE domain-enriched skipped', { message: err.message });
      }
    }
  }

  await Actor.setValue('SUMMARY', {
    domainsSubmitted: allOutput.length,
    domainsEnriched: okCount,
    domainsReturned: output.length,
    avgLeadScore: output.length > 0 ? Math.round(output.reduce((s, o) => s + o.leadScore, 0) / output.length) : 0,
    totalEmailsFound: output.reduce((s, o) => s + o.emails.length, 0),
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
