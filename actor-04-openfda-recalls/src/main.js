import { Actor, log } from 'apify';
import { fetchFdaRecalls } from './openfda.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting US FDA Recalls & Enforcement extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const recalls = await fetchFdaRecalls(input);
  log.info(`Fetched ${recalls.length} FDA recall records.`);

  if (recalls.length > 0) {
    await Actor.pushData(recalls);
    try {
      await Actor.charge({ eventName: 'recall-extracted', count: recalls.length });
    } catch (err) {
      log.debug('PPE per-recall charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: recalls.length,
    category: input.category || 'drug',
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
