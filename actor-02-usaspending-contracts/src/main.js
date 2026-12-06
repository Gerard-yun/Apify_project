import { Actor, log } from 'apify';
import { fetchFederalAwards } from './usaspending.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting USASpending.gov Federal Awards extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const awards = await fetchFederalAwards(input);
  const totalDollarValue = awards.reduce((sum, a) => sum + (a.awardAmount || 0), 0);
  log.info(`Fetched ${awards.length} federal awards totaling $${totalDollarValue.toLocaleString()}.`);

  if (awards.length > 0) {
    await Actor.pushData(awards);
    try {
      await Actor.charge({ eventName: 'award-extracted', count: awards.length });
    } catch (err) {
      log.debug('PPE per-award charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: awards.length,
    totalDollarValue,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
