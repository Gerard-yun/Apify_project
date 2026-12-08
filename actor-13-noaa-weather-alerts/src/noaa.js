const API_URL = 'https://api.weather.gov/alerts/active';

export function normalizeAlert(feature) {
  const p = feature?.properties ?? {};
  return {
    alertId: p.id ?? feature?.id ?? null,
    event: p.event ?? null,
    severity: p.severity ?? null,
    urgency: p.urgency ?? null,
    certainty: p.certainty ?? null,
    status: p.status ?? null,
    messageType: p.messageType ?? null,
    category: p.category ?? null,
    areaDesc: p.areaDesc ?? null,
    senderName: p.senderName ?? null,
    sent: p.sent ?? null,
    effective: p.effective ?? null,
    onset: p.onset ?? null,
    expires: p.expires ?? null,
    ends: p.ends ?? null,
    headline: p.headline ?? null,
    description: p.description ? String(p.description).slice(0, 2000) : null,
    instruction: p.instruction ? String(p.instruction).slice(0, 1000) : null,
    affectedZones: (p.affectedZones ?? []).slice(0, 20),
  };
}

export async function fetchNoaaAlerts(input = {}) {
  const { states = [], severities = [], eventKeyword = '', maxResults = 50 } = input;
  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 500));
  const kwLower = String(eventKeyword || '').trim().toLowerCase();

  const params = new URLSearchParams();
  params.set('status', 'actual');
  if (Array.isArray(states) && states.filter(Boolean).length > 0) {
    params.set('area', states.map((s) => String(s).trim().toUpperCase()).filter(Boolean).join(','));
  }
  if (Array.isArray(severities) && severities.filter(Boolean).length > 0) {
    params.set('severity', severities.filter(Boolean).join(','));
  }

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    headers: {
      Accept: 'application/geo+json',
      'User-Agent': 'NOAA-US-Weather-Alerts-MCP/1.0 (contact@apify-project.dev)',
    },
  });
  if (!response.ok) {
    const txt = await response.text().catch(() => '');
    throw new Error(`NOAA NWS API error ${response.status}: ${txt.slice(0, 300)}`);
  }

  const json = await response.json();
  const features = json.features ?? [];
  const results = [];

  for (const f of features) {
    const rec = normalizeAlert(f);
    if (kwLower && !String(rec.event || '').toLowerCase().includes(kwLower)) continue;
    results.push(rec);
    if (results.length >= limit) break;
  }

  return results;
}
