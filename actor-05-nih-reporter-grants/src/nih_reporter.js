const API_URL = 'https://api.reporter.nih.gov/v2/projects/search';

export function normalizeGrant(p) {
  const org = p.organization ?? {};
  const pis = (p.principal_investigators ?? []).map((pi) => pi.full_name).filter(Boolean);
  const ic = p.agency_ic_admin ?? {};
  const applId = p.appl_id ?? null;

  return {
    applId,
    projectNum: p.project_num ?? null,
    coreProjectNum: p.core_project_num ?? null,
    projectTitle: p.project_title ?? null,
    organizationName: org.org_name ?? null,
    organizationCity: org.org_city ?? null,
    organizationState: org.org_state ?? null,
    organizationCountry: org.org_country ?? null,
    awardAmount: typeof p.award_amount === 'number' ? p.award_amount : Number(p.award_amount) || 0,
    fiscalYear: p.fiscal_year ?? null,
    isActive: Boolean(p.is_active),
    principalInvestigators: pis,
    contactPiName: p.contact_pi_name ?? null,
    agencyCode: p.agency_code ?? null,
    fundingInstitute: ic.name ?? ic.abbreviation ?? null,
    activityCode: p.activity_code ?? null,
    projectStartDate: p.project_start_date ?? null,
    projectEndDate: p.project_end_date ?? null,
    awardNoticeDate: p.award_notice_date ?? null,
    abstractText: p.abstract_text ? String(p.abstract_text).slice(0, 1500) : null,
    url: applId ? `https://reporter.nih.gov/project-details/${applId}` : null,
  };
}

export async function fetchNihGrants(input = {}) {
  const {
    searchText = '',
    fiscalYears = [2025, 2026],
    organizationName = '',
    orgStates = [],
    minAwardAmount = 0,
    activeProjectsOnly = true,
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const criteria = {};

  if (searchText && String(searchText).trim()) {
    criteria.advanced_text_search = {
      operator: 'and',
      search_field: 'all',
      search_text: String(searchText).trim(),
    };
  }
  if (Array.isArray(fiscalYears) && fiscalYears.length > 0) {
    criteria.fiscal_years = fiscalYears.map((y) => Number(y)).filter((y) => Number.isInteger(y));
  }
  if (organizationName && String(organizationName).trim()) {
    criteria.org_names = [String(organizationName).trim()];
  }
  if (Array.isArray(orgStates) && orgStates.filter(Boolean).length > 0) {
    criteria.org_states = orgStates.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
  }
  if (Number(minAwardAmount) > 0) {
    criteria.award_amount_range = { min_amount: Number(minAwardAmount) };
  }
  if (activeProjectsOnly) {
    criteria.exclude_subprojects = true;
  }

  const results = [];
  let offset = 0;
  const maxPages = 15;

  for (let page = 0; page < maxPages && results.length < limit; page += 1) {
    const pageLimit = Math.min(100, limit - results.length);
    const payload = {
      criteria,
      offset,
      limit: pageLimit,
      sort_field: 'award_amount',
      sort_order: 'desc',
    };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'NIH-RePORTER-Grants-MCP/1.0',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`NIH RePORTER API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.results ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      if (activeProjectsOnly && !row.is_active) continue;
      results.push(normalizeGrant(row));
      if (results.length >= limit) break;
    }

    offset += rows.length;
    const total = data.meta?.total ?? 0;
    if (offset >= total) break;
  }

  return results;
}
