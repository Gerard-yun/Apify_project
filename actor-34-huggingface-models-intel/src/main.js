import { Actor, log } from 'apify';

await Actor.init();

try {
    await Actor.charge({ eventName: 'actor-start', count: 1 });
} catch (err) {
    log.debug(`PPE actor-start charge skipped: ${err.message}`);
}

const input = (await Actor.getInput()) ?? {};
const {
    resourceType = 'models',
    query = 'qwen',
    author = '',
    pipelineTag = '',
    sort = 'downloads',
    maxResults = 20,
} = input;

const safeType = resourceType === 'datasets' ? 'datasets' : 'models';
const safeLimit = Math.min(Math.max(Number(maxResults) || 20, 1), 200);

const params = new URLSearchParams();
if (query && String(query).trim()) params.set('search', String(query).trim());
if (author && String(author).trim()) params.set('author', String(author).trim());
if (safeType === 'models' && pipelineTag && String(pipelineTag).trim()) {
    params.set('pipeline_tag', String(pipelineTag).trim());
}
if (sort && String(sort).trim()) {
    params.set('sort', String(sort).trim());
    params.set('direction', '-1');
}
params.set('limit', String(safeLimit));
params.set('full', 'true');

const apiUrl = `https://huggingface.co/api/${safeType}?${params.toString()}`;
log.info(`Fetching Hugging Face Hub ${safeType}: ${apiUrl}`);

const response = await fetch(apiUrl, {
    headers: {
        'Accept': 'application/json',
        'User-Agent': 'Apify-HuggingFace-Intel-MCP/1.0',
    },
});

if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Hugging Face API returned HTTP ${response.status}: ${errText.slice(0, 300)}`);
}

const rawItems = await response.json();
if (!Array.isArray(rawItems)) {
    throw new Error('Unexpected Hugging Face API response format (expected JSON array).');
}

const items = rawItems.slice(0, safeLimit).map((item) => {
    const id = item.id || item.modelId || '';
    const inferredAuthor = item.author || (id.includes('/') ? id.split('/')[0] : '');
    const tags = Array.isArray(item.tags) ? item.tags : [];
    const licenseTag = tags.find((t) => typeof t === 'string' && t.startsWith('license:'));
    const license = licenseTag ? licenseTag.replace('license:', '') : (item.cardData?.license || null);
    const hubPath = safeType === 'datasets' ? `datasets/${id}` : id;

    return {
        resourceType: safeType,
        id,
        author: inferredAuthor,
        downloads: typeof item.downloads === 'number' ? item.downloads : 0,
        likes: typeof item.likes === 'number' ? item.likes : 0,
        trendingScore: typeof item.trendingScore === 'number' ? item.trendingScore : null,
        pipelineTag: item.pipeline_tag || null,
        libraryName: item.library_name || null,
        license,
        gated: item.gated ?? false,
        private: Boolean(item.private),
        tagsCount: tags.length,
        tags: tags.slice(0, 25),
        lastModified: item.lastModified || item.createdAt || null,
        createdAt: item.createdAt || null,
        url: id ? `https://huggingface.co/${hubPath}` : null,
        fetchedAt: new Date().toISOString(),
    };
});

if (items.length > 0) {
    await Actor.pushData(items);
    try {
        await Actor.charge({ eventName: 'item-extracted', count: items.length });
    } catch (err) {
        log.debug(`PPE item-extracted charge skipped: ${err.message}`);
    }
}

log.info(`Successfully extracted ${items.length} Hugging Face ${safeType}.`);
await Actor.exit();
