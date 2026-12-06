const API_BASE = 'https://clinicaltrials.gov/api/v2/studies';

/**
 * Normalize a raw ClinicalTrials.gov v2 study object into a clean,
 * flat, AI-agent & spreadsheet-friendly JSON record.
 */
export function normalizeStudy(study, includePrimaryOutcomes = true) {
  const protocol = study?.protocolSection ?? {};
  const id = protocol.identificationModule ?? {};
  const status = protocol.statusModule ?? {};
  const sponsor = protocol.sponsorCollaboratorsModule ?? {};
  const design = protocol.designModule ?? {};
  const conditions = protocol.conditionsModule ?? {};
  const arms = protocol.armsInterventionsModule ?? {};
  const outcomes = protocol.outcomesModule ?? {};
  const contacts = protocol.contactsLocationsModule ?? {};
  const eligibility = protocol.eligibilityModule ?? {};

  const nctId = id.nctId ?? null;
  const interventions = (arms.interventions ?? []).map((item) => ({
    type: item.type ?? null,
    name: item.name ?? null,
  }));

  const record = {
    nctId,
    briefTitle: id.briefTitle ?? null,
    officialTitle: id.officialTitle ?? null,
    acronym: id.acronym ?? null,
    overallStatus: status.overallStatus ?? null,
    phases: design.phases ?? [],
    studyType: design.studyType ?? null,
    leadSponsor: sponsor.leadSponsor?.name ?? null,
    sponsorClass: sponsor.leadSponsor?.class ?? null,
    collaborators: (sponsor.collaborators ?? []).map((c) => c.name).filter(Boolean),
    conditions: conditions.conditions ?? [],
    keywords: conditions.keywords ?? [],
    interventions: interventions.map((i) => i.name).filter(Boolean),
    interventionDetails: interventions,
    enrollmentCount: design.enrollmentInfo?.count ?? null,
    enrollmentType: design.enrollmentInfo?.type ?? null,
    startDate: status.startDateStruct?.date ?? null,
    primaryCompletionDate: status.primaryCompletionDateStruct?.date ?? null,
    completionDate: status.completionDateStruct?.date ?? null,
    firstSubmitDate: status.studyFirstSubmitDate ?? null,
    lastUpdatePostDate: status.lastUpdatePostDateStruct?.date ?? null,
    hasResults: Boolean(study?.hasResults),
    eligibilitySex: eligibility.sex ?? null,
    minimumAge: eligibility.minimumAge ?? null,
    maximumAge: eligibility.maximumAge ?? null,
    url: nctId ? `https://clinicaltrials.gov/study/${nctId}` : null,
  };

  if (includePrimaryOutcomes) {
    record.primaryOutcomes = (outcomes.primaryOutcomes ?? []).map((o) => ({
      measure: o.measure ?? null,
      timeFrame: o.timeFrame ?? null,
    }));
    const countries = new Set(
      (contacts.locations ?? []).map((loc) => loc.country).filter(Boolean)
    );
    record.countries = Array.from(countries);
    record.locationCount = (contacts.locations ?? []).length;
  }

  return record;
}

/**
 * Fetch and filter clinical trials from the official NIH ClinicalTrials.gov v2 API.
 */
export async function fetchClinicalTrials(input = {}) {
  const {
    condition = '',
    intervention = '',
    sponsor = '',
    queryTerm = '',
    statuses = [],
    phases = [],
    sponsorClass = 'ALL',
    updatedSince = '',
    maxResults = 50,
    includePrimaryOutcomes = true,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const phaseSet = new Set((phases ?? []).map((p) => String(p).toUpperCase()));
  const targetSponsorClass = String(sponsorClass || 'ALL').toUpperCase();
  const minUpdateDate = updatedSince ? String(updatedSince).trim() : '';

  const results = [];
  let pageToken = null;
  let pagesFetched = 0;
  const maxPages = 25; // safety cap against infinite pagination

  while (results.length < limit && pagesFetched < maxPages) {
    const params = new URLSearchParams();
    params.set('format', 'json');
    params.set('pageSize', String(Math.min(100, Math.max(limit * 2, 50))));
    params.set('sort', 'LastUpdatePostDate:desc');

    if (condition) params.set('query.cond', condition);
    if (intervention) params.set('query.intr', intervention);
    if (sponsor) params.set('query.spons', sponsor);
    if (queryTerm) params.set('query.term', queryTerm);
    if (Array.isArray(statuses) && statuses.length > 0) {
      params.set('filter.overallStatus', statuses.join(','));
    }
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const url = `${API_BASE}?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ClinicalTrials-Intelligence-MCP/1.0',
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`ClinicalTrials.gov API error ${response.status}: ${body.slice(0, 300)}`);
    }

    const data = await response.json();
    const studies = data.studies ?? [];
    pagesFetched += 1;

    if (studies.length === 0) break;

    let hitOlderThanCutoff = false;

    for (const study of studies) {
      const record = normalizeStudy(study, includePrimaryOutcomes);

      // Because results are sorted by LastUpdatePostDate desc, we can stop early
      if (minUpdateDate && record.lastUpdatePostDate && record.lastUpdatePostDate < minUpdateDate) {
        hitOlderThanCutoff = true;
        break;
      }

      if (targetSponsorClass !== 'ALL' && record.sponsorClass !== targetSponsorClass) {
        continue;
      }

      if (phaseSet.size > 0) {
        const hasMatch = record.phases.some((p) => phaseSet.has(String(p).toUpperCase()));
        if (!hasMatch) continue;
      }

      results.push(record);
      if (results.length >= limit) break;
    }

    if (hitOlderThanCutoff || !data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return results;
}
