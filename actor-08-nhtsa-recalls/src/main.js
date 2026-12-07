import { Actor, log } from 'apify';
import { fetchNhtsaData } from './nhtsa.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting NHTSA Vehicle Recalls & Complaints extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const records = await fetchNhtsaData(input);
  log.info(`Fetched ${records.length} NHTSA safety records.`);

  if (records.length > 0) {
    await Actor.pushData(records);
    try {
      await Actor.charge({ eventName: 'record-extracted', count: records.length });
    } catch (err) {
      log.debug('PPE per-record charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    mode: input.mode || 'recalls',
    make: input.make,
    model: input.model,
    modelYears: input.modelYears,
    fetchedCount: records.length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
