const INSTITUTIONS_URL = 'https://banks.data.fdic.gov/api/institutions';
const FAILURES_URL = 'https://banks.data.fdic.gov/api/failures';

const INSTITUTION_FIELDS = [
  'CERT',
  'NAME',
  'CITY',
  'STALP',
  'ZIP',
  'ACTIVE',
  'ASSET',
  'DEP',
  'DEPDOM',
  'EQ',
  'NETINC',
  'ROA',
  'ROE',
  'OFFICES',
  'BKCLASS',
  'REGAGNT',
  'NAMEHCR',
  'WEBADDR',
  'ESTYMD',
  'REPDTE',
].join(',');

const FAILURE_FIELDS = [
  'CERT',
  'NAME',
  'CITYST',
  'FAILDATE',
  'QBFASSET',
  'QBFDEP',
  'COST',
  'RESTYPE',
  'FIN',
  'SAVR',
].join(',');

function sanitizeFilter(val) {
  return String(val).replace(/["\\]/g, '').trim();
}

function normalizeWebsite(addr) {
  if (!addr) return null;
  const trimmed = String(addr).trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function normalizeInstitution(d) {
  const assetK = Number(d.ASSET) || 0;
  const depK = Number(d.DEP) || 0;
  const eqK = Number(d.EQ) || 0;
  const netIncK = d.NETINC !== undefined && d.NETINC !== null ? Number(d.NETINC) : null;

  return {
    recordType: 'institution',
    cert: d.CERT ? String(d.CERT) : null,
    name: d.NAME ?? null,
    holdingCompany: d.NAMEHCR ?? null,
    city: d.CITY ?? null,
    state: d.STALP ?? null,
    zip: d.ZIP ?? null,
    active: d.ACTIVE === 1 || d.ACTIVE === '1',
    totalAssetsUsd: assetK * 1000,
    totalDepositsUsd: depK * 1000,
    totalEquityUsd: eqK * 1000,
    netIncomeUsd: netIncK !== null ? netIncK * 1000 : null,
    roa: d.ROA ?? null,
    roe: d.ROE ?? null,
    offices: d.OFFICES ?? null,
    charterClass: d.BKCLASS ?? null,
    primaryRegulator: d.REGAGNT ?? null,
    establishedDate: d.ESTYMD ?? null,
    reportDate: d.REPDTE ?? null,
    website: normalizeWebsite(d.WEBADDR),
  };
}

export function normalizeFailure(d) {
  return {
    recordType: 'failure',
    cert: d.CERT ? String(d.CERT) : null,
    name: d.NAME ?? null,
    cityState: d.CITYST ?? null,
    failDate: d.FAILDATE ?? null,
    assetsAtFailureUsd: (Number(d.QBFASSET) || 0) * 1000,
    depositsAtFailureUsd: (Number(d.QBFDEP) || 0) * 1000,
    estimatedLossUsd: d.COST !== undefined && d.COST !== null ? Number(d.COST) * 1000 : null,
    resolutionType: d.RESTYPE ?? null,
    fund: d.SAVR ?? null,
  };
}

export async function fetchFdicBanks(input = {}) {
  const {
    mode = 'institutions',
    bankName = '',
    state = '',
    activeOnly = true,
    minAssetsMillions = 0,
    sortBy = 'ASSET',
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const isFailures = String(mode).toLowerCase() === 'failures';
  const baseUrl = isFailures ? FAILURES_URL : INSTITUTIONS_URL;

  const filterParts = [];
  if (!isFailures && activeOnly) {
    filterParts.push('ACTIVE:1');
  }
  if (state && String(state).trim()) {
    const st = sanitizeFilter(state).toUpperCase();
    filterParts.push(isFailures ? `CITYST:*${st}*` : `STALP:${st}`);
  }
  if (!isFailures && Number(minAssetsMillions) > 0) {
    const minThousands = Math.round(Number(minAssetsMillions) * 1000);
    filterParts.push(`ASSET:[${minThousands} TO *]`);
  }

  const results = [];
  let offset = 0;
  const maxPages = 15;

  for (let p = 0; p < maxPages && results.length < limit; p += 1) {
    const pageLimit = Math.min(100, limit - results.length);
    const params = new URLSearchParams();
    params.set('fields', isFailures ? FAILURE_FIELDS : INSTITUTION_FIELDS);
    params.set('limit', String(pageLimit));
    params.set('offset', String(offset));
    params.set('sort_by', isFailures ? 'FAILDATE' : (sortBy || 'ASSET'));
    params.set('sort_order', 'DESC');

    if (filterParts.length > 0) {
      params.set('filters', filterParts.join(' AND '));
    }
    if (bankName && String(bankName).trim()) {
      params.set('search', `NAME:${sanitizeFilter(bankName)}`);
    }

    const url = `${baseUrl}?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'FDIC-US-Banks-Financials-MCP/1.0',
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`FDIC API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.data ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      const d = row.data ?? row;
      results.push(isFailures ? normalizeFailure(d) : normalizeInstitution(d));
      if (results.length >= limit) break;
    }

    offset += rows.length;
    const total = data.totals?.count ?? 0;
    if (offset >= total) break;
  }

  return results;
}
