import { Actor, log } from 'apify';
import { fetchFederalRegisterDocs } from './federal_register.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting US Federal Register regulatory extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const docs = await fetchFederalRegisterDocs(input);
  log.info(`Fetched ${docs.length} Federal Register documents.`);

  if (docs.length > 0) {
    await Actor.pushData(docs);
    try {
      await Actor.charge({ eventName: 'document-extracted', count: docs.length });
    } catch (err) {
      log.debug('PPE per-document charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: docs.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
