import { Actor, log } from 'apify';

function scoreToGrade(score) {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

async function queryOsvVulns(ecosystem, name, version) {
  try {
    const body = { package: { ecosystem, name } };
    if (version) body.version = version;
    const res = await fetch('https://api.osv.dev/v1/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { vulnCount: 0, vulnIds: [] };
    const data = await res.json();
    const vulns = Array.isArray(data.vulns) ? data.vulns : [];
    return {
      vulnCount: vulns.length,
      vulnIds: vulns.map((v) => v.id).filter(Boolean).slice(0, 10),
    };
  } catch {
    return { vulnCount: 0, vulnIds: [] };
  }
}

function computePackageHealth({ monthlyDownloads, daysSinceLastPublish, vulnCount, isDeprecated, hasRepo, hasLicense }) {
  let score = 50;
  if (monthlyDownloads >= 1000000) score += 20;
  else if (monthlyDownloads >= 100000) score += 15;
  else if (monthlyDownloads >= 10000) score += 10;
  else if (monthlyDownloads > 0) score += 5;

  if (daysSinceLastPublish !== null) {
    if (daysSinceLastPublish <= 90) score += 15;
    else if (daysSinceLastPublish <= 365) score += 10;
    else if (daysSinceLastPublish > 730) score -= 15;
  }

  if (hasRepo) score += 8;
  if (hasLicense) score += 7;
  if (vulnCount > 0) score -= Math.min(35, vulnCount * 15);
  if (isDeprecated) score -= 40;

  const finalScore = Math.max(0, Math.min(100, score));
  let maintenanceStatus = 'STABLE';
  if (isDeprecated) maintenanceStatus = 'DEPRECATED';
  else if (daysSinceLastPublish !== null && daysSinceLastPublish <= 90) maintenanceStatus = 'ACTIVE';
  else if (daysSinceLastPublish !== null && daysSinceLastPublish > 540) maintenanceStatus = 'STALE';

  return { healthScore: finalScore, healthGrade: scoreToGrade(finalScore), maintenanceStatus };
}

async function fetchNpm(name, checkSecurityVulns) {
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
  const cleanRepo = repoUrl ? repoUrl.replace(/^git\+/, '').replace(/\.git$/, '') : null;
  const lastPublishDate = latest ? (meta.time?.[latest] ?? meta.time?.modified ?? null) : null;
  const daysSinceLastPublish = lastPublishDate && !Number.isNaN(Date.parse(lastPublishDate))
    ? Math.max(0, Math.floor((Date.now() - Date.parse(lastPublishDate)) / 86400000))
    : null;

  const isDeprecated = Boolean(verObj.deprecated);
  const license = typeof meta.license === 'string' ? meta.license : (meta.license?.type ?? null);
  const deps = Object.keys(verObj.dependencies ?? {});
  const hasTypeScriptTypes = Boolean(verObj.types || verObj.typings || verObj.exports?.['.']?.types);
  const isEsm = verObj.type === 'module';

  const osv = checkSecurityVulns ? await queryOsvVulns('npm', meta.name || name, latest) : { vulnCount: 0, vulnIds: [] };
  const health = computePackageHealth({
    monthlyDownloads: mo.downloads ?? 0,
    daysSinceLastPublish,
    vulnCount: osv.vulnCount,
    isDeprecated,
    hasRepo: Boolean(cleanRepo),
    hasLicense: Boolean(license),
  });

  return {
    ecosystem: 'npm',
    name: meta.name || name,
    latestVersion: latest,
    description: meta.description ?? null,
    ...health,
    isDeprecated,
    weeklyDownloads: wk.downloads ?? null,
    monthlyDownloads: mo.downloads ?? null,
    knownVulnCount: osv.vulnCount,
    knownVulnIds: osv.vulnIds,
    license,
    hasTypeScriptTypes,
    isEsm,
    dependencyCount: deps.length,
    dependencies: deps.slice(0, 25),
    maintainers: (meta.maintainers ?? []).map((m) => m.name).filter(Boolean).slice(0, 10),
    homepage: meta.homepage ?? null,
    repositoryUrl: cleanRepo,
    lastPublishDate,
    daysSinceLastPublish,
    registryUrl: `https://www.npmjs.com/package/${name}`,
    checkedAt: new Date().toISOString(),
  };
}

async function fetchPypi(name, checkSecurityVulns) {
  const enc = encodeURIComponent(name);
  const [res, statsRes] = await Promise.all([
    fetch(`https://pypi.org/pypi/${enc}/json`, { headers: { Accept: 'application/json' } }),
    fetch(`https://pypistats.org/api/packages/${enc.toLowerCase()}/recent`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Apify-Package-Intel-MCP/2.0' },
      signal: AbortSignal.timeout(6000),
    }).catch(() => null),
  ]);
  if (!res.ok) return null;
  const data = await res.json();
  const stats = statsRes && statsRes.ok ? await statsRes.json().catch(() => ({})) : {};
  const info = data.info ?? {};
  const latest = info.version ?? null;
  const files = latest ? (data.releases?.[latest] ?? []) : [];
  const lastPublishDate = files[0]?.upload_time_iso_8601 ?? null;
  const daysSinceLastPublish = lastPublishDate && !Number.isNaN(Date.parse(lastPublishDate))
    ? Math.max(0, Math.floor((Date.now() - Date.parse(lastPublishDate)) / 86400000))
    : null;

  const projUrls = info.project_urls ?? {};
  const repoUrl = projUrls.Source || projUrls.Repository || projUrls.GitHub || projUrls.Homepage || info.home_page || null;
  const weeklyDownloads = stats?.data?.last_week ?? null;
  const monthlyDownloads = stats?.data?.last_month ?? null;
  const license = info.license ? String(info.license).slice(0, 80) : null;
  const deps = Array.isArray(info.requires_dist) ? info.requires_dist.map((d) => String(d).split(/[ ;(<>=!~]/)[0]).filter(Boolean) : [];
  const isDeprecated = Boolean(info.yanked);

  const osv = checkSecurityVulns ? await queryOsvVulns('PyPI', info.name || name, latest) : { vulnCount: 0, vulnIds: [] };
  const health = computePackageHealth({
    monthlyDownloads: monthlyDownloads ?? 0,
    daysSinceLastPublish,
    vulnCount: osv.vulnCount,
    isDeprecated,
    hasRepo: Boolean(repoUrl),
    hasLicense: Boolean(license),
  });

  return {
    ecosystem: 'PyPI',
    name: info.name || name,
    latestVersion: latest,
    description: info.summary ?? null,
    ...health,
    isDeprecated,
    weeklyDownloads,
    monthlyDownloads,
    knownVulnCount: osv.vulnCount,
    knownVulnIds: osv.vulnIds,
    license,
    pythonRequires: info.requires_python ?? null,
    dependencyCount: deps.length,
    dependencies: Array.from(new Set(deps)).slice(0, 25),
    maintainers: [info.author, info.maintainer].filter(Boolean),
    homepage: info.home_page || projUrls.Homepage || null,
    repositoryUrl: repoUrl,
    lastPublishDate,
    daysSinceLastPublish,
    registryUrl: `https://pypi.org/project/${name}/`,
    checkedAt: new Date().toISOString(),
  };
}

await Actor.init();
try {
  const input = (await Actor.getInput()) ?? {};
  const {
    npmPackages = ['apify', 'crawlee', 'openai'],
    pypiPackages = ['fastapi', 'pydantic'],
    checkSecurityVulns = true,
  } = input;

  try { await Actor.charge({ eventName: 'actor-start' }); } catch {}

  const npmList = (Array.isArray(npmPackages) ? npmPackages : []).map((s) => String(s || '').trim()).filter(Boolean);
  const pypiList = (Array.isArray(pypiPackages) ? pypiPackages : []).map((s) => String(s || '').trim()).filter(Boolean);

  const [npmRes, pypiRes] = await Promise.all([
    Promise.all(npmList.map((pkg) => fetchNpm(pkg, checkSecurityVulns).catch(() => null))),
    Promise.all(pypiList.map((pkg) => fetchPypi(pkg, checkSecurityVulns).catch(() => null))),
  ]);

  const results = [...npmRes, ...pypiRes].filter(Boolean);

  log.info(`Analyzed ${results.length} npm/PyPI packages.`);
  if (results.length > 0) {
    await Actor.pushData(results);
    try { await Actor.charge({ eventName: 'package-extracted', count: results.length }); } catch {}
  }

  const avgHealth = results.length > 0 ? Math.round(results.reduce((s, r) => s + r.healthScore, 0) / results.length) : 0;
  await Actor.setValue('SUMMARY', {
    packagesAnalyzed: results.length,
    avgHealthScore: avgHealth,
    vulnerablePackagesCount: results.filter((r) => r.knownVulnCount > 0).length,
    deprecatedPackagesCount: results.filter((r) => r.isDeprecated).length,
    capturedAt: new Date().toISOString(),
  });
} catch (error) {
  log.exception(error, 'Actor failed');
  throw error;
} finally {
  await Actor.exit();
}
