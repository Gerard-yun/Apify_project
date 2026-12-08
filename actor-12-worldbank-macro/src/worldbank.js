export async function fetchWorldBankData(input = {}) {
  const {
    countries = ['USA', 'KOR', 'JPN', 'DEU'],
    indicator = 'NY.GDP.MKTP.CD',
    customIndicatorCode = '',
    startYear = 2020,
    endYear = 2025,
    nonNullOnly = true,
    maxResults = 100,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 100, 1000));
  const code = String(customIndicatorCode || indicator || 'NY.GDP.MKTP.CD').trim();
  const countryParam =
    Array.isArray(countries) && countries.filter(Boolean).length > 0
      ? countries.map((c) => String(c).trim()).join(';')
      : 'all';

  const results = [];
  let page = 1;
  const maxPages = 15;

  while (results.length < limit && page <= maxPages) {
    const url = `https://api.worldbank.org/v2/country/${encodeURIComponent(countryParam)}/indicator/${encodeURIComponent(code)}?format=json&per_page=100&page=${page}&date=${Number(startYear) || 2020}:${Number(endYear) || 2025}`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'WorldBank-Macro-MCP/1.0' },
    });
    if (!response.ok) {
      const txt = await response.text().catch(() => '');
      throw new Error(`World Bank API error ${response.status}: ${txt.slice(0, 300)}`);
    }

    const json = await response.json();
    if (!Array.isArray(json) || json.length < 2 || !Array.isArray(json[1])) break;
    const meta = json[0] ?? {};
    const rows = json[1];
    if (rows.length === 0) break;

    for (const r of rows) {
      if (nonNullOnly && (r.value === null || r.value === undefined)) continue;
      results.push({
        countryIso3: r.countryiso3code || r.country?.id || null,
        countryName: r.country?.value ?? null,
        indicatorId: r.indicator?.id ?? code,
        indicatorName: r.indicator?.value ?? null,
        year: r.date ? Number(r.date) : null,
        value: r.value !== null && r.value !== undefined ? Number(r.value) : null,
        unit: r.unit || null,
      });
      if (results.length >= limit) break;
    }

    if (page >= (meta.pages ?? 1)) break;
    page += 1;
  }

  return results;
}
