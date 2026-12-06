const API_URL = 'https://api.usaspending.gov/api/v2/search/spending_by_award/';

const CATEGORY_TO_CODES = {
  contracts: ['A', 'B', 'C', 'D'],
  grants: ['02', '03', '04', '05'],
  idvs: ['IDV_A', 'IDV_B', 'IDV_B_A', 'IDV_B_B', 'IDV_B_C', 'IDV_C', 'IDV_D', 'IDV_E'],
  loans: ['07', '08'],
};

const AWARD_FIELDS = [
  'Award ID',
  'Recipient Name',
  'Award Amount',
  'Total Outlays',
  'Awarding Agency',
  'Awarding Sub Agency',
  'Funding Agency',
  'Award Type',
  'Start Date',
  'End Date',
  'Description',
  'NAICS Code',
  'Place of Performance City Code',
  'Place of Performance State Code',
  'Place of Performance Country Code',
  'generated_internal_id',
];

export function normalizeAward(row) {
  const internalId = row.generated_internal_id ?? null;
  return {
    awardId: row['Award ID'] ?? null,
    recipientName: row['Recipient Name'] ?? null,
    awardAmount: typeof row['Award Amount'] === 'number' ? row['Award Amount'] : Number(row['Award Amount']) || 0,
    totalOutlays: row['Total Outlays'] ?? null,
    awardingAgency: row['Awarding Agency'] ?? null,
    awardingSubAgency: row['Awarding Sub Agency'] ?? null,
    fundingAgency: row['Funding Agency'] ?? null,
    awardType: row['Award Type'] ?? null,
    startDate: row['Start Date'] ?? null,
    endDate: row['End Date'] ?? null,
    description: row.Description ?? null,
    naicsCode: row['NAICS Code'] ?? null,
    placeOfPerformance: {
      city: row['Place of Performance City Code'] ?? null,
      state: row['Place of Performance State Code'] ?? null,
      country: row['Place of Performance Country Code'] ?? null,
    },
    internalId,
    url: internalId ? `https://www.usaspending.gov/award/${encodeURIComponent(internalId)}` : null,
  };
}

export async function fetchFederalAwards(input = {}) {
  const {
    keywords = [],
    recipientName = '',
    awardingAgency = '',
    awardCategory = 'contracts',
    startDate = '2025-01-01',
    endDate = '2026-12-31',
    minAwardAmount,
    maxAwardAmount,
    naicsCodes = [],
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const awardTypeCodes = CATEGORY_TO_CODES[awardCategory] ?? CATEGORY_TO_CODES.contracts;

  const filters = {
    award_type_codes: awardTypeCodes,
    time_period: [
      {
        start_date: startDate || '2025-01-01',
        end_date: endDate || '2026-12-31',
      },
    ],
  };

  if (Array.isArray(keywords) && keywords.filter(Boolean).length > 0) {
    filters.keywords = keywords.filter(Boolean);
  }
  if (recipientName && String(recipientName).trim()) {
    filters.recipient_search_text = [String(recipientName).trim()];
  }
  if (awardingAgency && String(awardingAgency).trim()) {
    filters.agencies = [
      {
        type: 'awarding',
        tier: 'toptier',
        name: String(awardingAgency).trim(),
      },
    ];
  }
  if (
    (minAwardAmount !== undefined && minAwardAmount !== null && minAwardAmount !== '') ||
    (maxAwardAmount !== undefined && maxAwardAmount !== null && maxAwardAmount !== '')
  ) {
    const bound = {};
    if (minAwardAmount !== undefined && minAwardAmount !== null && minAwardAmount !== '') {
      bound.lower_bound = Number(minAwardAmount);
    }
    if (maxAwardAmount !== undefined && maxAwardAmount !== null && maxAwardAmount !== '') {
      bound.upper_bound = Number(maxAwardAmount);
    }
    filters.award_amounts = [bound];
  }
  if (Array.isArray(naicsCodes) && naicsCodes.filter(Boolean).length > 0) {
    filters.naics_codes = { require: naicsCodes.map((c) => String(c).trim()).filter(Boolean) };
  }

  const results = [];
  let page = 1;
  const maxPages = 15;

  while (results.length < limit && page <= maxPages) {
    const pageLimit = Math.min(100, limit - results.length);
    const payload = {
      fields: AWARD_FIELDS,
      filters,
      limit: pageLimit,
      page,
      sort: 'Award Amount',
      order: 'desc',
    };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'USASpending-Federal-Contracts-MCP/1.0',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`USASpending.gov API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.results ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      results.push(normalizeAward(row));
      if (results.length >= limit) break;
    }

    if (!data.page_metadata?.hasNext) break;
    page += 1;
  }

  return results;
}
