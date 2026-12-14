import { Actor, log } from 'apify';

async function fetchNpm(name) {
  const enc = encodeURIComponent(name);
  const [metaRes, wkRes, moRes] = await Promise.all([
    fetch(`https://registry.npmjs.org/${enc}`, { headers: { Accept: 'application/json' } }),
    fetch(`https://api.npmjs.org/downloads/point/last-week/${enc}`).catch(() => null),
    fetch(`https://api.npmjs.org/downloads/point/last-month/${enc}`).catch(() => null),
  ]);
  if (!metaRes.ok) return null;
  const meta = await metaRes.json();
  const latest = meta['dist-tags']?.latest ?? null;
  const verObj = latest ? (meta.versions?.[latest] ?? {}) : {};
  const wk = wkRes && wkRes.ok ? await wkRes.json().catch(() => ({})) : {};
  const mo = moRes && moRes.ok ? await moRes.json().catch(() => ({})) : {};
  const repoUrl = typeof meta.repository === 'string' ? meta.repository : (meta.repository?.url ?? null);

  return {
    ecosystem: 'npm',
    name: meta.name || name,
    latestVersion: latest,
    description: meta.description ?? null,
    weeklyDownloads: wk.downloads ?? null,
    monthlyDownloads: mo.downloads ?? null,
    license: typeof meta.license === 'string' ? meta.license : (meta.license?.type ?? null),
    dependencyCount: Object.keys(verObj.dependencies ?? {}).length,
    maintainers: (meta.maintainers ?? []).map((m) => m.name).filter(Boolean).slice(0, 10),
    homepage: meta.homepage ?? null,
    repositoryUrl: repoUrl ? repoUrl.replace(/^git\+/, '').replace(/\.git$/, '') : null,
    lastPublishDate: latest ? (meta.time?.[latest] ?? meta.time?.modified ?? null) : null,
    registryUrl: `https://www.npmjs.com/package/${name}`,
  };
}

async function fetchPypi(name) {
  const res = await fetch(`https://pypi.org/pypi/${encodeURIComponent(name)}/json`, { headers: { Accept: 'application/json' } });
  if (!res.ok) return null;
  const data = await res.json();
  const info = data.info ?? {};
  const latest = info.version ?? null;
  const files = latest ? (data.releases?.[latest] ?? []) : [];
  const lastPublishDate = files[0]?.upload_time_iso_8601 ?? null;
  const projUrls = info.project_urls ?? {};
  const repoUrl = projUrls.Source || projUrls.Repository || projUrls.GitHub || projUrls.Homepage || info.home_page || null;

  return {
    ecosystem: 'PyPI',
    name: info.name || name,
    latestVersion: latest,
    description: info.summary ?? null,
    weeklyDownloads: null,
    monthlyDownloads: null,
    license: info.license ? String(info.license).slice(0, 80) : null,
    dependencyCount: Array.isArray(info.requires_dist) ? info.requires_dist.length : 0,
    maintainers: [info.author, info.maintainer].filter(Boolean),
    homepage: info.home_page || projUrls.Homepage || null,
    repositoryUrl: repoUrl,
    lastPublishDate,
    registryUrl: `https://pypi.org/project/${name}/`,
  };
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const { npmPackages = ['apify', 'crawlee', 'openai'], pypiPackages = ['fastapi', 'pydantic'] } = input;
  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const results = [];
  for (const pkg of (Array.isArray(npmPackages) ? npmPackages : []).map((s) => String(s || '').trim()).filter(Boolean)) {
    const r = await fetchNpm(pkg).catch(() => null);
    if (r) results.push(r);
  }
  for (const pkg of (Array.isArray(pypiPackages) ? pypiPackages : []).map((s) => String(s || '').trim()).filter(Boolean)) {
    const r = await fetchPypi(pkg).catch(() => null);
    if (r) results.push(r);
  }

  log.info(`Analyzed ${results.length} packages.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'package-extracted', count: results.length }); } catch {}
  }

  await Actor.setValue('SUMMARY', { packagesAnalyzed: results.length, capturedAt: new Date().toISOString() });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
