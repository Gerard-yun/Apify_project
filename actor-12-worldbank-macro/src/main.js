import { Actor, log } from 'apify';
import { fetchWorldBankData } from './worldbank.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting World Bank Macro extraction', { input });
  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const observations = await fetchWorldBankData(input);
  log.info(`Fetched ${observations.length} World Bank observations.`);

  if (observations.length > 0) {
    await Actor.pushData(observations);
    try { await Actor.charge({ eventName: 'observation-extracted', count: observations.length }); } catch (err) { log.debug('PPE obs skipped', { message: err.message }); }
  }

  await Actor.setValue('SUMMARY', {
    indicator: input.customIndicatorCode || input.indicator || 'NY.GDP.MKTP.CD',
    fetchedCount: observations.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
