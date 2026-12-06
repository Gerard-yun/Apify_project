import { Actor, log } from 'apify';
import { fetchClinicalTrials } from './clinical_trials.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting ClinicalTrials.gov Intelligence extraction', { input });

  // Charge flat start event (Pay-Per-Event)
  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE charge skipped (local or non-PPE mode)', { message: err.message });
  }

  const trials = await fetchClinicalTrials(input);
  log.info(`Fetched ${trials.length} matching clinical trials.`);

  if (trials.length > 0) {
    await Actor.pushData(trials);
    try {
      await Actor.charge({ eventName: 'trial-extracted', count: trials.length });
    } catch (err) {
      log.debug('PPE per-trial charge skipped (local or non-PPE mode)', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: trials.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
