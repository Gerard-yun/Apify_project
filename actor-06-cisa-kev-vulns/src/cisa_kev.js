const CISA_KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

export function normalizeKev(v) {
  const cveID = v.cveID ?? null;
  return {
    cveID,
    vendorProject: v.vendorProject ?? null,
    product: v.product ?? null,
    vulnerabilityName: v.vulnerabilityName ?? null,
    dateAdded: v.dateAdded ?? null,
    dueDate: v.dueDate ?? null,
    shortDescription: v.shortDescription ?? null,
    requiredAction: v.requiredAction ?? null,
    knownRansomwareCampaignUse: v.knownRansomwareCampaignUse ?? 'Unknown',
    cwes: v.cwes ?? [],
    notes: v.notes ?? null,
    nvdUrl: cveID ? `https://nvd.nist.gov/vuln/detail/${cveID}` : null,
  };
}

export async function fetchCisaKev(input = {}) {
  const {
    vendor = '',
    product = '',
    cveIds = [],
    keyword = '',
    ransomwareOnly = false,
    addedSince = '',
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const vendorLower = String(vendor || '').trim().toLowerCase();
  const productLower = String(product || '').trim().toLowerCase();
  const keywordLower = String(keyword || '').trim().toLowerCase();
  const cveSet = new Set((cveIds ?? []).map((c) => String(c).trim().toUpperCase()).filter(Boolean));
  const sinceDate = String(addedSince || '').trim();

  const response = await fetch(CISA_KEV_URL, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'CISA-KEV-Vulnerabilities-MCP/1.0',
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`CISA KEV feed error ${response.status}: ${text.slice(0, 300)}`);
  }

  const catalog = await response.json();
  const all = catalog.vulnerabilities ?? [];

  // Sort newest dateAdded first
  const sorted = [...all].sort((a, b) => String(b.dateAdded || '').localeCompare(String(a.dateAdded || '')));

  const matched = [];
  for (const v of sorted) {
    if (cveSet.size > 0 && !cveSet.has(String(v.cveID || '').toUpperCase())) continue;
    if (sinceDate && v.dateAdded && v.dateAdded < sinceDate) continue;
    if (ransomwareOnly && String(v.knownRansomwareCampaignUse || '').toLowerCase() !== 'known') continue;
    if (vendorLower && !String(v.vendorProject || '').toLowerCase().includes(vendorLower)) continue;
    if (productLower && !String(v.product || '').toLowerCase().includes(productLower)) continue;
    if (keywordLower) {
      const hay = `${v.vulnerabilityName || ''} ${v.shortDescription || ''} ${v.requiredAction || ''}`.toLowerCase();
      if (!hay.includes(keywordLower)) continue;
    }

    matched.push(normalizeKev(v));
    if (matched.length >= limit) break;
  }

  return {
    catalogVersion: catalog.catalogVersion ?? null,
    dateReleased: catalog.dateReleased ?? null,
    totalCatalogCount: catalog.count ?? all.length,
    vulnerabilities: matched,
  };
}
