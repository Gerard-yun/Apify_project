import { Actor, log } from 'apify';

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { baseCurrency = 'USD', targetCurrencies = ['EUR', 'KRW', 'JPY', 'GBP', 'CNY'], amount = 1, startDate = '', endDate = '' } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const base = String(baseCurrency || 'USD').trim().toUpperCase();
  const amt = Number(amount) > 0 ? Number(amount) : 1;
  const targets = (Array.isArray(targetCurrencies) ? targetCurrencies : []).map((c) => String(c || '').trim().toUpperCase()).filter((c) => c && c !== base);

  let path = 'latest';
  if (startDate && String(startDate).trim()) {
    path = endDate && String(endDate).trim()
      ? `${String(startDate).trim()}..${String(endDate).trim()}`
      : `${String(startDate).trim()}..`;
  }

  const params = new URLSearchParams({ base });
  if (targets.length > 0) params.set('symbols', targets.join(','));

  const res = await fetch(`https://api.frankfurter.dev/v1/${path}?${params.toString()}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'Global-FX-Rates-MCP/1.0' },
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`FX API error ${res.status}: ${txt.slice(0, 300)}`);
  }
  const data = await res.json();

  const results = [];
  if (path === 'latest') {
    const date = data.date ?? null;
    for (const [currency, rate] of Object.entries(data.rates ?? {})) {
      results.push({
        date,
        baseCurrency: data.base || base,
        targetCurrency: currency,
        rate: Number(rate),
        amount: amt,
        convertedAmount: Number((Number(rate) * amt).toFixed(6)),
      });
    }
  } else {
    for (const [date, rateMap] of Object.entries(data.rates ?? {})) {
      for (const [currency, rate] of Object.entries(rateMap ?? {})) {
        results.push({
          date,
          baseCurrency: data.base || base,
          targetCurrency: currency,
          rate: Number(rate),
          amount: amt,
          convertedAmount: Number((Number(rate) * amt).toFixed(6)),
        });
      }
    }
  }

  log.info(`Extracted ${results.length} FX rate records.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'rate-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { baseCurrency: base, ratesExtracted: results.length, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
