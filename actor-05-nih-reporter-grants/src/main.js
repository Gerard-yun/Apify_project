import { Actor, log } from 'apify';
import { fetchNihGrants } from './nih_reporter.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting NIH RePORTER Grants extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const grants = await fetchNihGrants(input);
  const totalFundingUsd = grants.reduce((sum, g) => sum + (g.awardAmount || 0), 0);
  log.info(`Fetched ${grants.length} NIH grants totaling $${totalFundingUsd.toLocaleString()}.`);

  if (grants.length > 0) {
    await Actor.pushData(grants);
    try {
      await Actor.charge({ eventName: 'grant-extracted', count: grants.length });
    } catch (err) {
      log.debug('PPE per-grant charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: grants.length,
    totalFundingUsd,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
