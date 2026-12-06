const ALLOWED_CATEGORIES = new Set(['drug', 'food', 'device']);

function escapeFdaValue(val) {
  return String(val).replace(/["\\]/g, '').trim();
}

export function normalizeRecall(item, category) {
  return {
    recallNumber: item.recall_number ?? null,
    eventId: item.event_id ?? null,
    category,
    classification: item.classification ?? null,
    status: item.status ?? null,
    recallingFirm: item.recalling_firm ?? null,
    productType: item.product_type ?? null,
    productDescription: item.product_description ?? null,
    reasonForRecall: item.reason_for_recall ?? null,
    voluntaryMandated: item.voluntary_mandated ?? null,
    initialFirmNotification: item.initial_firm_notification ?? null,
    distributionPattern: item.distribution_pattern ?? null,
    productQuantity: item.product_quantity ?? null,
    codeInfo: item.code_info ?? null,
    reportDate: item.report_date ?? null,
    recallInitiationDate: item.recall_initiation_date ?? null,
    centerClassificationDate: item.center_classification_date ?? null,
    terminationDate: item.termination_date ?? null,
    city: item.city ?? null,
    state: item.state ?? null,
    country: item.country ?? null,
  };
}

export async function fetchFdaRecalls(input = {}) {
  const {
    category = 'drug',
    classification = 'ALL',
    status = 'ALL',
    recallingFirm = '',
    searchKeyword = '',
    reportDateSince = '',
    maxResults = 50,
  } = input;

  const cat = ALLOWED_CATEGORIES.has(String(category).toLowerCase())
    ? String(category).toLowerCase()
    : 'drug';
  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));

  const queryParts = [];
  if (classification && classification !== 'ALL') {
    queryParts.push(`classification:"${escapeFdaValue(classification)}"`);
  }
  if (status && status !== 'ALL') {
    queryParts.push(`status:"${escapeFdaValue(status)}"`);
  }
  if (recallingFirm && String(recallingFirm).trim()) {
    queryParts.push(`recalling_firm:"${escapeFdaValue(recallingFirm)}"`);
  }
  if (searchKeyword && String(searchKeyword).trim()) {
    const kw = escapeFdaValue(searchKeyword);
    queryParts.push(`(reason_for_recall:"${kw}"+OR+product_description:"${kw}")`);
  }
  if (reportDateSince && /^\d{8}$/.test(String(reportDateSince).trim())) {
    queryParts.push(`report_date:[${String(reportDateSince).trim()}+TO+20991231]`);
  }

  const results = [];
  let skip = 0;
  const maxPages = 15;

  for (let p = 0; p < maxPages && results.length < limit; p += 1) {
    const pageLimit = Math.min(100, limit - results.length);
    let url = `https://api.fda.gov/${cat}/enforcement.json?limit=${pageLimit}&skip=${skip}&sort=report_date:desc`;
    if (queryParts.length > 0) {
      url += `&search=${queryParts.join('+AND+')}`;
    }

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'OpenFDA-Recalls-Enforcement-MCP/1.0',
      },
    });

    if (response.status === 404) {
      // openFDA returns 404 when no records match the query
      break;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`openFDA API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.results ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      results.push(normalizeRecall(row, cat));
      if (results.length >= limit) break;
    }

    const total = data.meta?.results?.total ?? 0;
    skip += rows.length;
    if (skip >= total) break;
  }

  return results;
}
