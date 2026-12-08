const ENDPOINTS = {
  avg_interest_rates: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates',
  debt_to_penny: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny',
  auctions: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/auctions_query',
};

function toNum(v) {
  if (v === null || v === undefined || v === '' || v === 'null') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function normalizeTreasuryRow(row, dataset) {
  if (dataset === 'debt_to_penny') {
    return {
      dataset,
      recordDate: row.record_date ?? null,
      debtHeldByPublicUsd: toNum(row.debt_held_public_amt),
      intragovernmentalHoldingsUsd: toNum(row.intragov_hold_amt),
      totalPublicDebtUsd: toNum(row.tot_pub_debt_out_amt),
    };
  }
  if (dataset === 'auctions') {
    return {
      dataset,
      recordDate: row.record_date ?? row.issue_date ?? null,
      issueDate: row.issue_date ?? null,
      securityType: row.security_type ?? null,
      securityDesc: row.security_term ?? row.security_type ?? null,
      cusip: row.cusip ?? null,
      highYieldPct: toNum(row.high_yield),
      bidToCoverRatio: toNum(row.bid_to_cover_ratio),
      totalAcceptedUsd: toNum(row.total_accepted),
    };
  }
  return {
    dataset: 'avg_interest_rates',
    recordDate: row.record_date ?? null,
    securityTypeDesc: row.security_type_desc ?? null,
    securityDesc: row.security_desc ?? null,
    avgInterestRatePct: toNum(row.avg_interest_rate_amt),
  };
}

export async function fetchTreasuryData(input = {}) {
  const {
    dataset = 'avg_interest_rates',
    startDate = '2025-01-01',
    endDate = '',
    securityFilter = '',
    maxResults = 50,
  } = input;

  const key = ENDPOINTS[dataset] ? dataset : 'avg_interest_rates';
  const baseUrl = ENDPOINTS[key];
  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const secLower = String(securityFilter || '').trim().toLowerCase();

  const filters = [];
  if (startDate && String(startDate).trim()) filters.push(`record_date:gte:${String(startDate).trim()}`);
  if (endDate && String(endDate).trim()) filters.push(`record_date:lte:${String(endDate).trim()}`);

  const results = [];
  let page = 1;
  const maxPages = 15;

  while (results.length < limit && page <= maxPages) {
    const params = new URLSearchParams();
    params.set('sort', '-record_date');
    params.set('page[number]', String(page));
    params.set('page[size]', '100');
    if (filters.length > 0) params.set('filter', filters.join(','));

    const response = await fetch(`${baseUrl}?${params.toString()}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'US-Treasury-Fiscal-MCP/1.0' },
    });
    if (!response.ok) {
      const txt = await response.text().catch(() => '');
      throw new Error(`US Treasury API error ${response.status}: ${txt.slice(0, 300)}`);
    }

    const json = await response.json();
    const rows = json.data ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      const rec = normalizeTreasuryRow(row, key);
      if (secLower) {
        const hay = `${rec.securityDesc || ''} ${rec.securityType || ''} ${rec.securityTypeDesc || ''}`.toLowerCase();
        if (!hay.includes(secLower)) continue;
      }
      results.push(rec);
      if (results.length >= limit) break;
    }

    const totalPages = json.meta?.['total-pages'] ?? 1;
    if (page >= totalPages) break;
    page += 1;
  }

  return results;
}
