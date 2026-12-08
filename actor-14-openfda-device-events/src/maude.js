const API_URL = 'https://api.fda.gov/device/event.json';

function esc(v) {
  return String(v).replace(/["\\]/g, '').trim();
}

export function normalizeMaudeEvent(item) {
  const dev = (item.device ?? [])[0] ?? {};
  const mdrText = (item.mdr_text ?? [])
    .map((t) => t.text)
    .filter(Boolean)
    .join(' | ');

  return {
    reportNumber: item.report_number ?? null,
    mdrReportKey: item.mdr_report_key ?? null,
    eventType: item.event_type ?? null,
    dateReceived: item.date_received ?? null,
    dateOfEvent: item.date_of_event ?? null,
    brandName: dev.brand_name ?? null,
    genericName: dev.generic_name ?? null,
    modelNumber: dev.model_number ?? null,
    manufacturerName: dev.manufacturer_d_name ?? item.manufacturer_name ?? null,
    deviceClass: dev.openfda?.device_class ?? null,
    medicalSpecialty: dev.openfda?.medical_specialty_description ?? null,
    adverseEventFlag: item.adverse_event_flag ?? null,
    productProblemFlag: item.product_problem_flag ?? null,
    eventSummary: mdrText ? mdrText.slice(0, 1500) : null,
  };
}

export async function fetchMaudeEvents(input = {}) {
  const {
    brandName = '',
    manufacturer = '',
    eventType = 'ALL',
    dateReceivedSince = '',
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const queryParts = [];
  if (brandName && String(brandName).trim()) queryParts.push(`device.brand_name:"${esc(brandName)}"`);
  if (manufacturer && String(manufacturer).trim()) queryParts.push(`device.manufacturer_d_name:"${esc(manufacturer)}"`);
  if (eventType && eventType !== 'ALL') queryParts.push(`event_type:"${esc(eventType)}"`);
  if (dateReceivedSince && /^\d{8}$/.test(String(dateReceivedSince).trim())) {
    queryParts.push(`date_received:[${String(dateReceivedSince).trim()}+TO+20991231]`);
  }

  const results = [];
  let skip = 0;
  const maxPages = 15;

  for (let p = 0; p < maxPages && results.length < limit; p += 1) {
    const pageLimit = Math.min(100, limit - results.length);
    let url = `${API_URL}?limit=${pageLimit}&skip=${skip}&sort=date_received:desc`;
    if (queryParts.length > 0) url += `&search=${queryParts.join('+AND+')}`;

    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'OpenFDA-MAUDE-MCP/1.0' },
    });
    if (response.status === 404) break;
    if (!response.ok) {
      const txt = await response.text().catch(() => '');
      throw new Error(`openFDA MAUDE API error ${response.status}: ${txt.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.results ?? [];
    if (rows.length === 0) break;

    for (const r of rows) {
      results.push(normalizeMaudeEvent(r));
      if (results.length >= limit) break;
    }

    skip += rows.length;
    const total = data.meta?.results?.total ?? 0;
    if (skip >= total) break;
  }

  return results;
}
