import { Actor, log } from 'apify';
import { fetchGleifEntities } from './gleif.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting GLEIF Global LEI extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const entities = await fetchGleifEntities(input);
  log.info(`Fetched ${entities.length} GLEIF LEI records.`);

  if (entities.length > 0) {
    await Actor.pushData(entities);
    try {
      await Actor.charge({ eventName: 'entity-extracted', count: entities.length });
    } catch (err) {
      log.debug('PPE per-entity charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: entities.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
