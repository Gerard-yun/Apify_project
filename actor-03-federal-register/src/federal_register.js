const API_URL = 'https://www.federalregister.gov/api/v1/documents.json';

const REQUEST_FIELDS = [
  'document_number',
  'title',
  'type',
  'subtype',
  'abstract',
  'publication_date',
  'effective_on',
  'comments_close_on',
  'dates',
  'agencies',
  'citation',
  'docket_ids',
  'regulation_id_numbers',
  'significant',
  'executive_order_number',
  'signing_date',
  'html_url',
  'pdf_url',
  'body_html_url',
  'public_inspection_pdf_url',
];

export function normalizeDocument(doc) {
  return {
    documentNumber: doc.document_number ?? null,
    title: doc.title ?? null,
    documentType: doc.type ?? null,
    subtype: doc.subtype ?? null,
    abstract: doc.abstract ?? null,
    publicationDate: doc.publication_date ?? null,
    effectiveOn: doc.effective_on ?? null,
    commentsCloseOn: doc.comments_close_on ?? null,
    datesText: doc.dates ?? null,
    agencies: (doc.agencies ?? []).map((a) => a.name || a.raw_name).filter(Boolean),
    agencySlugs: (doc.agencies ?? []).map((a) => a.slug).filter(Boolean),
    citation: doc.citation ?? null,
    docketIds: doc.docket_ids ?? [],
    regulationIdNumbers: doc.regulation_id_numbers ?? [],
    significant: Boolean(doc.significant),
    executiveOrderNumber: doc.executive_order_number ?? null,
    signingDate: doc.signing_date ?? null,
    htmlUrl: doc.html_url ?? null,
    pdfUrl: doc.pdf_url ?? null,
  };
}

export async function fetchFederalRegisterDocs(input = {}) {
  const {
    term = '',
    documentTypes = [],
    agencies = [],
    publishedSince = '',
    publishedUntil = '',
    significantOnly = false,
    maxResults = 50,
  } = input;

  const limit = Math.max(1, Math.min(Number(maxResults) || 50, 1000));
  const results = [];
  let page = 1;
  const maxPages = 15;

  while (results.length < limit && page <= maxPages) {
    const perPage = Math.min(100, limit - results.length);
    const params = new URLSearchParams();
    params.set('per_page', String(perPage));
    params.set('page', String(page));
    params.set('order', 'newest');

    for (const f of REQUEST_FIELDS) {
      params.append('fields[]', f);
    }

    if (term && String(term).trim()) {
      params.set('conditions[term]', String(term).trim());
    }
    if (Array.isArray(documentTypes)) {
      for (const t of documentTypes.filter(Boolean)) {
        params.append('conditions[type][]', String(t).toUpperCase());
      }
    }
    if (Array.isArray(agencies)) {
      for (const a of agencies.filter(Boolean)) {
        params.append('conditions[agencies][]', String(a).trim().toLowerCase());
      }
    }
    if (publishedSince && String(publishedSince).trim()) {
      params.set('conditions[publication_date][gte]', String(publishedSince).trim());
    }
    if (publishedUntil && String(publishedUntil).trim()) {
      params.set('conditions[publication_date][lte]', String(publishedUntil).trim());
    }
    if (significantOnly) {
      params.set('conditions[significant]', '1');
    }

    const url = `${API_URL}?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'FederalRegister-Regulatory-MCP/1.0',
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`FederalRegister.gov API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const docs = data.results ?? [];
    if (docs.length === 0) break;

    for (const doc of docs) {
      results.push(normalizeDocument(doc));
      if (results.length >= limit) break;
    }

    if (!data.next_page_url || page >= (data.total_pages ?? 1)) break;
    page += 1;
  }

  return results;
}
