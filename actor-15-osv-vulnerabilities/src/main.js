import { Actor, log } from 'apify';
import { scanOsvPackages } from './osv.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting OSV.dev Package Vulnerability Scan', { packageCount: input.packages?.length || 0 });
  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const vulns = await scanOsvPackages(input);
  log.info(`Found ${vulns.length} OSV vulnerability records.`);

  if (vulns.length > 0) {
    await Actor.pushData(vulns);
    try { await Actor.charge({ eventName: 'vuln-extracted', count: vulns.length }); } catch (err) { log.debug('PPE vuln skipped', { message: err.message }); }
  }

  await Actor.setValue('SUMMARY', {
    packagesScanned: Array.isArray(input.packages) ? input.packages.length : 0,
    vulnerabilitiesFound: vulns.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
