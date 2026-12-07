import { Actor, log } from 'apify';
import { fetchFdicBanks } from './fdic.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) ?? {};
  log.info('Starting FDIC US Banks extraction', { input });

  try {
    await Actor.charge({ eventName: 'actor-start' });
  } catch (err) {
    log.debug('PPE start charge skipped', { message: err.message });
  }

  const banks = await fetchFdicBanks(input);
  const combinedAssetsUsd = banks.reduce(
    (sum, b) => sum + (b.totalAssetsUsd || b.assetsAtFailureUsd || 0),
    0
  );
  log.info(`Fetched ${banks.length} FDIC records.`);

  if (banks.length > 0) {
    await Actor.pushData(banks);
    try {
      await Actor.charge({ eventName: 'bank-extracted', count: banks.length });
    } catch (err) {
      log.debug('PPE per-bank charge skipped', { message: err.message });
    }
  }

  await Actor.setValue('SUMMARY', {
    mode: input.mode || 'institutions',
    fetchedCount: banks.length,
    combinedAssetsUsd,
    filters: input,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor execution failed');
  throw error;
} finally {
  await Actor.exit();
}
