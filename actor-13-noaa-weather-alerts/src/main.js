import { Actor, log } from 'apify';
import { fetchNoaaAlerts } from './noaa.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting NOAA NWS Weather Alerts extraction', { input });
  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const alerts = await fetchNoaaAlerts(input);
  log.info(`Fetched ${alerts.length} active NOAA weather alerts.`);

  if (alerts.length > 0) {
    await Actor.pushData(alerts);
    try { await Actor.charge({ eventName: 'alert-extracted', count: alerts.length }); } catch (err) { log.debug('PPE alert skipped', { message: err.message }); }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: alerts.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
