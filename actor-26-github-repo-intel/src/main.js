import { Actor, log } from 'apify';

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    query = 'mcp server',
    language = '',
    minStars = 50,
    createdAfter = '',
    excludeArchived = true,
    sortBy = 'stars',
    maxResults = 30,
    githubToken = '',
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const limit = Math.max(1, Math.min(Number(maxResults) || 30, 300));
  const qParts = [String(query || 'ai').trim()];
  if (language && String(language).trim()) qParts.push(`language:${String(language).trim()}`);
  if (Number(minStars) > 0) qParts.push(`stars:>=${Number(minStars)}`);
  if (createdAfter && /^\d{4}-\d{2}-\d{2}$/.test(String(createdAfter).trim())) {
    qParts.push(`created:>=${String(createdAfter).trim()}`);
  }
  if (excludeArchived) qParts.push('archived:false');

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'GitHub-Repo-Intel-MCP/2.0',
  };
  if (githubToken && String(githubToken).trim()) {
    headers.Authorization = `Bearer ${String(githubToken).trim()}`;
  }

  const results = [];
  let totalMatches = 0;

  for (let page = 1; page <= 4 && results.length < limit; page += 1) {
    const perPage = Math.min(100, limit - results.length);
    const params = new URLSearchParams({
      q: qParts.join(' '),
      sort: sortBy || 'stars',
      order: 'desc',
      per_page: String(perPage),
      page: String(page),
    });

    const res = await fetch(`https://api.github.com/search/repositories?${params.toString()}`, { headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`GitHub API error ${res.status}: ${txt.slice(0, 300)}`);
    }
    const data = await res.json();
    if (page === 1) totalMatches = data.total_count ?? 0;
    const items = data.items ?? [];
    if (items.length === 0) break;

    const nowMs = Date.now();
    for (const r of items) {
      const stars = r.stargazers_count ?? 0;
      const forks = r.forks_count ?? 0;
      const createdMs = r.created_at ? Date.parse(r.created_at) : NaN;
      const pushedMs = r.pushed_at ? Date.parse(r.pushed_at) : NaN;

      const repoAgeDays = !Number.isNaN(createdMs) ? Math.max(1, Math.floor((nowMs - createdMs) / 86400000)) : null;
      const daysSinceLastPush = !Number.isNaN(pushedMs) ? Math.max(0, Math.floor((nowMs - pushedMs) / 86400000)) : null;
      const starsPerDay = repoAgeDays ? Number((stars / repoAgeDays).toFixed(2)) : null;
      const forkToStarRatioPct = stars > 0 ? Number(((forks / stars) * 100).toFixed(1)) : 0;

      let activityStatus = 'UNKNOWN';
      if (r.archived) activityStatus = 'ARCHIVED';
      else if (daysSinceLastPush !== null) {
        if (daysSinceLastPush <= 7) activityStatus = 'HYPER_ACTIVE';
        else if (daysSinceLastPush <= 30) activityStatus = 'ACTIVE';
        else if (daysSinceLastPush <= 180) activityStatus = 'MAINTAINED';
        else activityStatus = 'STALE';
      }

      const homepage = (r.homepage || '').trim() || null;
      const hasCommercialHomepage = Boolean(homepage && !/github\.com|github\.io/i.test(homepage));

      // Breakout / Investor Momentum Score (0-100)
      let momentumScore = 0;
      if (starsPerDay >= 10) momentumScore += 35;
      else if (starsPerDay >= 2) momentumScore += 25;
      else if (starsPerDay >= 0.5) momentumScore += 15;
      else momentumScore += 5;

      if (activityStatus === 'HYPER_ACTIVE') momentumScore += 25;
      else if (activityStatus === 'ACTIVE') momentumScore += 18;
      else if (activityStatus === 'MAINTAINED') momentumScore += 10;

      if (r.owner?.type === 'Organization') momentumScore += 15;
      if (hasCommercialHomepage) momentumScore += 15;
      if (stars >= 500) momentumScore += 10;
      momentumScore = Math.min(100, momentumScore);

      results.push({
        id: r.id,
        fullName: r.full_name,
        name: r.name,
        owner: r.owner?.login ?? null,
        ownerType: r.owner?.type ?? null,
        ownerUrl: r.owner?.html_url ?? null,
        description: r.description ?? null,
        stars,
        forks,
        watchers: r.watchers_count ?? 0,
        openIssues: r.open_issues_count ?? 0,
        repoAgeDays,
        starsPerDay,
        forkToStarRatioPct,
        daysSinceLastPush,
        activityStatus,
        momentumScore,
        isArchived: Boolean(r.archived),
        isTemplate: Boolean(r.is_template),
        hasCommercialHomepage,
        language: r.language ?? null,
        topics: r.topics ?? [],
        license: r.license?.spdx_id ?? null,
        homepage,
        defaultBranch: r.default_branch ?? null,
        createdAt: r.created_at ?? null,
        updatedAt: r.updated_at ?? null,
        pushedAt: r.pushed_at ?? null,
        htmlUrl: r.html_url ?? null,
        extractedAt: new Date().toISOString(),
      });
      if (results.length >= limit) break;
    }
  }

  log.info(`Extracted ${results.length} GitHub repositories (total matches: ${totalMatches}).`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'repo-extracted', count: results.length }); } catch {}
  }

  const langCounts = {};
  for (const r of results) {
    if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
  }

  await Actor.setValue('SUMMARY', {
    query: qParts.join(' '),
    totalGitHubMatches: totalMatches,
    fetchedCount: results.length,
    hyperActiveCount: results.filter((r) => r.activityStatus === 'HYPER_ACTIVE').length,
    orgOwnedCount: results.filter((r) => r.ownerType === 'Organization').length,
    commercialHomepageCount: results.filter((r) => r.hasCommercialHomepage).length,
    topLanguages: Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([language, count]) => ({ language, count })),
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
