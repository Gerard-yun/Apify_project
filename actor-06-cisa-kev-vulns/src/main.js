import { Actor, log } from 'apify';
import { fetchCisaKev } from './cisa_kev.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting CISA KEV vulnerability extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const { catalogVersion, dateReleased, totalCatalogCount, vulnerabilities } = await fetchCisaKev(input);
  log.info(`Fetched ${vulnerabilities.length} matching KEV records (catalog ${catalogVersion}, total ${totalCatalogCount}).`);

  if (vulnerabilities.length > 0) {
    await Actor.pushData(vulnerabilities);
    try {
      await Actor.charge({ eventName: 'cve-extracted', count: vulnerabilities.length });
    } catch (err) {
      log.debug('PPE per-cve charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    catalogVersion,
    dateReleased,
    totalCatalogCount,
    fetchedCount: vulnerabilities.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
