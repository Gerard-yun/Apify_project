import { Actor, log } from 'apify';
import { fetchMaudeEvents } from './maude.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting US FDA MAUDE Device Events extraction', { input });
  try { await Actor.charge({ eventName: 'actor-start' }); } catch (err) { log.debug('PPE start skipped', { message: err.message }); }

  const events = await fetchMaudeEvents(input);
  log.info(`Fetched ${events.length} FDA MAUDE device events.`);

  if (events.length > 0) {
    await Actor.pushData(events);
    try { await Actor.charge({ eventName: 'event-extracted', count: events.length }); } catch (err) { log.debug('PPE event skipped', { message: err.message }); }
  }

  await Actor.setValue('SUMMARY', {
    fetchedCount: events.length,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
