const RECALLS_BASE = 'https://api.nhtsa.gov/recalls/recallsByVehicle';
const COMPLAINTS_BASE = 'https://api.nhtsa.gov/complaints/complaintsByVehicle';

export function normalizeRecall(r, make, model, year) {
  return {
    recordType: 'recall',
    campaignOrOdiNumber: r.NHTSACampaignNumber ?? null,
    manufacturer: r.Manufacturer ?? null,
    make: r.Make ?? make,
    model: r.Model ?? model,
    modelYear: Number(r.ModelYear || year),
    component: r.Component ?? null,
    reportDate: r.ReportReceivedDate ?? null,
    summary: r.Summary ?? null,
    consequence: r.Consequence ?? null,
    remedy: r.Remedy ?? null,
    notes: r.Notes ?? null,
    parkIt: Boolean(r.parkIt),
    parkOutside: Boolean(r.parkOutSide),
    overTheAirUpdate: Boolean(r.overTheAirUpdate),
  };
}

export function normalizeComplaint(c, make, model, year) {
  return {
    recordType: 'complaint',
    campaignOrOdiNumber: c.odiNumber ? String(c.odiNumber) : null,
    manufacturer: c.manufacturer ?? null,
    make,
    model,
    modelYear: Number(year),
    component: c.components ?? null,
    reportDate: c.dateComplaintFiled ?? null,
    dateOfIncident: c.dateOfIncident ?? null,
    summary: c.summary ?? null,
    crash: Boolean(c.crash),
    fire: Boolean(c.fire),
    numberOfInjuries: c.numberOfInjuries ?? 0,
    numberOfDeaths: c.numberOfDeaths ?? 0,
    remedy: null,
  };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'NHTSA-Vehicle-Recalls-MCP/1.0',
    },
  });
  if (response.status === 400 || response.status === 404) {
    return { results: [] };
  }
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`NHTSA API error ${response.status}: ${text.slice(0, 300)}`);
  }
  return response.json();
}

export async function fetchNhtsaData(input = {}) {
  const {
    mode = 'recalls',
    make = 'Tesla',
    model = 'Model Y',
    modelYears = [2024, 2025],
    componentKeyword = '',
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const years = (Array.isArray(modelYears) && modelYears.length > 0 ? modelYears : [2024])
    .map((y) => Number(y))
    .filter((y) => Number.isInteger(y) && y >= 1950 && y <= 2030);
  const compLower = String(componentKeyword || '').trim().toLowerCase();
  const modeLower = String(mode || 'recalls').toLowerCase();

  const results = [];

  for (const year of years) {
    if (results.length >= limit) break;
    const qs = new URLSearchParams({
      make: String(make).trim(),
      model: String(model).trim(),
      modelYear: String(year),
    }).toString();

    if (modeLower === 'recalls' || modeLower === 'both') {
      const data = await fetchJson(`${RECALLS_BASE}?${qs}`);
      for (const r of data.results ?? []) {
        const rec = normalizeRecall(r, make, model, year);
        if (compLower && !String(rec.component || '').toLowerCase().includes(compLower)) continue;
        results.push(rec);
        if (results.length >= limit) break;
      }
    }

    if (results.length >= limit) break;

    if (modeLower === 'complaints' || modeLower === 'both') {
      const data = await fetchJson(`${COMPLAINTS_BASE}?${qs}`);
      for (const c of data.results ?? []) {
        const rec = normalizeComplaint(c, make, model, year);
        if (compLower && !String(rec.component || '').toLowerCase().includes(compLower)) continue;
        results.push(rec);
        if (results.length >= limit) break;
      }
    }
  }

  return results;
}
