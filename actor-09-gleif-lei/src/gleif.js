const GLEIF_BASE = 'https://api.gleif.org/api/v1/lei-records';

export function normalizeLeiRecord(item) {
  const attr = item?.attributes ?? {};
  const entity = attr.entity ?? {};
  const reg = attr.registration ?? {};
  const legalAddr = entity.legalAddress ?? {};
  const hqAddr = entity.headquartersAddress ?? {};
  const lei = item?.id ?? attr.lei ?? null;

  return {
    lei,
    legalName: entity.legalName?.name ?? null,
    otherNames: (entity.otherNames ?? []).map((n) => n.name).filter(Boolean),
    jurisdiction: entity.jurisdiction ?? null,
    category: entity.category ?? null,
    entityStatus: entity.status ?? null,
    registrationStatus: reg.status ?? null,
    initialRegistrationDate: reg.initialRegistrationDate ?? null,
    lastUpdateDate: reg.lastUpdateDate ?? null,
    nextRenewalDate: reg.nextRenewalDate ?? null,
    country: legalAddr.country ?? null,
    city: legalAddr.city ?? null,
    postalCode: legalAddr.postalCode ?? null,
    legalAddressLines: legalAddr.addressLines ?? [],
    headquartersCountry: hqAddr.country ?? null,
    headquartersCity: hqAddr.city ?? null,
    registrationAuthorityId: entity.registeredAt?.id ?? null,
    registrationAuthorityEntityId: entity.registeredAs ?? null,
    bicCodes: attr.bic ?? [],
    gleifUrl: lei ? `https://search.gleif.org/#/record/${lei}` : null,
  };
}

export async function fetchGleifEntities(input = {}) {
  const {
    query = '',
    leiCodes = [],
    country = '',
    registrationStatus = 'ALL',
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const results = [];
  let pageNumber = 1;
  const maxPages = 15;

  while (results.length < limit && pageNumber <= maxPages) {
    const pageSize = Math.min(100, limit - results.length);
    const params = new URLSearchParams();
    params.set('page[size]', String(pageSize));
    params.set('page[number]', String(pageNumber));

    if (Array.isArray(leiCodes) && leiCodes.filter(Boolean).length > 0) {
      params.set('filter[lei]', leiCodes.map((c) => String(c).trim().toUpperCase()).filter(Boolean).join(','));
    } else if (query && String(query).trim()) {
      params.set('filter[fulltext]', String(query).trim());
    }

    if (country && String(country).trim()) {
      params.set('filter[entity.legalAddress.country]', String(country).trim().toUpperCase());
    }
    if (registrationStatus && registrationStatus !== 'ALL') {
      params.set('filter[registration.status]', String(registrationStatus).toUpperCase());
    }

    const url = `${GLEIF_BASE}?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.api+json',
        'User-Agent': 'GLEIF-Global-LEI-KYC-MCP/1.0',
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`GLEIF API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const rows = data.data ?? [];
    if (rows.length === 0) break;

    for (const row of rows) {
      results.push(normalizeLeiRecord(row));
      if (results.length >= limit) break;
    }

    const lastPage = data.meta?.pagination?.lastPage ?? 1;
    if (pageNumber >= lastPage) break;
    pageNumber += 1;
  }

  return results;
}
