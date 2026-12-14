import { Actor, log } from 'apify';

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { query = 'mcp server', language = '', minStars = 50, sortBy = 'stars', maxResults = 30 } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxResults) || 30, 200));
  const qParts = [String(query || 'ai').trim()];
  if (language && String(language).trim()) qParts.push(`language:${String(language).trim()}`);
  if (Number(minStars) > 0) qParts.push(`stars:>=${Number(minStars)}`);

  const results = [];
  for (let page = 1; page <= 3 && results.length < limit; page += 1) {
    const perPage = Math.min(100, limit - results.length);
    const params = new URLSearchParams({ q: qParts.join(' '), sort: sortBy || 'stars', order: 'desc', per_page: String(perPage), page: String(page) });
    const res = await fetch(`https://api.github.com/search/repositories?${params.toString()}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'GitHub-Repo-Intel-MCP/1.0' },
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`GitHub API error ${res.status}: ${txt.slice(0, 300)}`);
    }
    const data = await res.json();
    const items = data.items ?? [];
    if (items.length === 0) break;

    for (const r of items) {
      results.push({
        id: r.id,
        fullName: r.full_name,
        name: r.name,
        owner: r.owner?.login ?? null,
        ownerType: r.owner?.type ?? null,
        ownerUrl: r.owner?.html_url ?? null,
        description: r.description ?? null,
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        watchers: r.watchers_count ?? 0,
        openIssues: r.open_issues_count ?? 0,
        language: r.language ?? null,
        topics: r.topics ?? [],
        license: r.license?.spdx_id ?? null,
        homepage: r.homepage || null,
        defaultBranch: r.default_branch ?? null,
        createdAt: r.created_at ?? null,
        updatedAt: r.updated_at ?? null,
        pushedAt: r.pushed_at ?? null,
        htmlUrl: r.html_url ?? null,
      });
      if (results.length >= limit) break;
    }
  }

  log.info(`Extracted ${results.length} GitHub repositories.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'repo-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { query: qParts.join(' '), fetchedCount: results.length, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
