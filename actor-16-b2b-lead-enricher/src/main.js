import { Actor, log } from 'apify';
import { CheerioCrawler } from 'crawlee';
import { extractSignalsFromHtml, normalizeDomainInput } from './enricher.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  const {
    domains = ['stripe.com', 'linear.app', 'apify.com'],
    crawlContactPages = true,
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
      metaDescription: null,
      emails: new Set(),
      phones: new Set(),
      linkedinUrl: null,
      twitterUrl: null,
      githubUrl: null,
      youtubeUrl: null,
      instagramUrl: null,
      techStack: new Set(),
      hasPricingPage: false,
      pricingUrl: null,
      atsProvider: null,
      careersUrl: null,
      pagesCrawled: 0,
      status: 'FAILED',
      error: null,
    });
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

      for (const e of sig.emails) rec.emails.add(e);
      for (const p of sig.phones) rec.phones.add(p);
      for (const t of sig.techStack) rec.techStack.add(t);

      rec.linkedinUrl = rec.linkedinUrl || sig.socials.linkedinUrl || null;
      rec.twitterUrl = rec.twitterUrl || sig.socials.twitterUrl || null;
      rec.githubUrl = rec.githubUrl || sig.socials.githubUrl || null;
      rec.youtubeUrl = rec.youtubeUrl || sig.socials.youtubeUrl || null;
      rec.instagramUrl = rec.instagramUrl || sig.socials.instagramUrl || null;

      if (sig.pricingUrl) {
        rec.hasPricingPage = true;
        rec.pricingUrl = rec.pricingUrl || sig.pricingUrl;
      }
      if (sig.atsProvider) rec.atsProvider = sig.atsProvider;
      if (sig.careersUrl) rec.careersUrl = rec.careersUrl || sig.careersUrl;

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

  const output = Array.from(store.values()).map((r) => ({
    domain: r.domain,
    url: r.url,
    companyTitle: r.companyTitle,
    metaDescription: r.metaDescription,
    emails: Array.from(r.emails).slice(0, 15),
    phones: Array.from(r.phones).slice(0, 5),
    linkedinUrl: r.linkedinUrl,
    twitterUrl: r.twitterUrl,
    githubUrl: r.githubUrl,
    youtubeUrl: r.youtubeUrl,
    instagramUrl: r.instagramUrl,
    techStack: Array.from(r.techStack).sort(),
    hasPricingPage: r.hasPricingPage,
    pricingUrl: r.pricingUrl,
    atsProvider: r.atsProvider,
    careersUrl: r.careersUrl,
    pagesCrawled: r.pagesCrawled,
    status: r.status,
    error: r.error,
  }));

  const okCount = output.filter((o) => o.status === 'OK').length;
  log.info(`Enriched ${okCount}/${output.length} B2B domains.`);

  if (output.length > 0) {
    await Actor.pushData(output);
    try {
      await Actor.charge({ eventName: 'domain-enriched', count: okCount || output.length });
    } catch (err) {
      log.debug('PPE domain-enriched skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    domainsSubmitted: output.length,
    domainsEnriched: okCount,
    totalEmailsFound: output.reduce((s, o) => s + o.emails.length, 0),
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
