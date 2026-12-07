import { Actor, log } from 'apify';
import { fetchFdaDrugLabels } from './drug_labels.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting US FDA Drug Labels extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const labels = await fetchFdaDrugLabels(input);
  log.info(`Fetched ${labels.length} FDA drug label records.`);

  if (labels.length > 0) {
    await Actor.pushData(labels);
    try {
      await Actor.charge({ eventName: 'label-extracted', count: labels.length });
    } catch (err) {
      log.debug('PPE per-label charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: labels.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
