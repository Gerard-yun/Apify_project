const API_URL = 'https://api.fda.gov/drug/label.json';

function escapeFda(val) {
  return String(val).replace(/["\\]/g, '').trim();
}

function firstText(arr, maxLen = 2000) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  const text = arr.join('\n').trim();
  return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text;
}

export function normalizeLabel(item) {
  const ofda = item.openfda ?? {};
  const setId = item.set_id ?? null;

  return {
    id: item.id ?? null,
    setId,
    effectiveTime: item.effective_time ?? null,
    version: item.version ?? null,
    brandNames: ofda.brand_name ?? [],
    genericNames: ofda.generic_name ?? [],
    substanceNames: ofda.substance_name ?? [],
    manufacturerNames: ofda.manufacturer_name ?? [],
    productType: (ofda.product_type ?? [])[0] ?? null,
    routes: ofda.route ?? [],
    pharmClassEpc: ofda.pharm_class_epc ?? [],
    ndcCodes: (ofda.product_ndc ?? []).slice(0, 20),
    hasBoxedWarning: Array.isArray(item.boxed_warning) && item.boxed_warning.length > 0,
    boxedWarning: firstText(item.boxed_warning, 1500),
    indicationsAndUsage: firstText(item.indications_and_usage, 2000),
    dosageAndAdministration: firstText(item.dosage_and_administration, 2000),
    contraindications: firstText(item.contraindications, 1500),
    warningsAndCautions: firstText(item.warnings_and_cautions || item.warnings, 1500),
    adverseReactions: firstText(item.adverse_reactions, 1500),
    drugInteractions: firstText(item.drug_interactions, 1500),
    dailyMedUrl: setId ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(setId)}` : null,
  };
}

export async function fetchFdaDrugLabels(input = {}) {
  const {
    brandName = '',
    genericName = '',
    manufacturer = '',
    indicationKeyword = '',
    boxedWarningOnly = false,
    maxResults = 20,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 20, 200));
  const queryParts = [];

  if (brandName && String(brandName).trim()) {
    queryParts.push(`openfda.brand_name:"${escapeFda(brandName)}"`);
  }
  if (genericName && String(genericName).trim()) {
    queryParts.push(`(openfda.generic_name:"${escapeFda(genericName)}"+OR+openfda.substance_name:"${escapeFda(genericName)}")`);
  }
  if (manufacturer && String(manufacturer).trim()) {
    queryParts.push(`openfda.manufacturer_name:"${escapeFda(manufacturer)}"`);
  }
  if (indicationKeyword && String(indicationKeyword).trim()) {
    queryParts.push(`indications_and_usage:"${escapeFda(indicationKeyword)}"`);
  }
  if (boxedWarningOnly) {
    queryParts.push('_exists_:boxed_warning');
  }

  const results = [];
  let skip = 0;
  const maxPages = 5;

  for (let p = 0; p < maxPages && results.length < limit; p += 1) {
    const pageLimit = Math.min(100, limit - results.length);
    let url = `${API_URL}?limit=${pageLimit}&skip=${skip}`;
    if (queryParts.length > 0) {
      url += `&search=${queryParts.join('+AND+')}`;
    }

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'OpenFDA-Drug-Labels-MCP/1.0',
      },
    });

    if (response.status === 404) break;
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`openFDA Drug Label API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.results ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      results.push(normalizeLabel(row));
      if (results.length >= limit) break;
    }

    const total = data.meta?.results?.total ?? 0;
    skip += rows.length;
    if (skip >= total) break;
  }

  return results;
}
