import { Actor, log } from 'apify';
import { fetchTreasuryData } from './treasury.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting US Treasury Fiscal Data extraction', { input });
  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const records = await fetchTreasuryData(input);
  log.info(`Fetched ${records.length} US Treasury records.`);

  if (records.length > 0) {
    await Actor.pushData(records);
    try { await Actor.charge({ eventName: 'record-extracted', count: records.length }); } catch (err) { log.debug('PPE record skipped', { message: err.message }); }
  }

  await Actor.setValue('SUMMARY', {
    dataset: input.dataset || 'avg_interest_rates',
    fetchedCount: records.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
