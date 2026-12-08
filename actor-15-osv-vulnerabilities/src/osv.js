const OSV_QUERY_URL = 'https://api.osv.dev/v1/query';

function extractFixedVersions(affected = [], pkgName = '') {
  const fixed = new Set();
  for (const a of affected) {
    if (pkgName && a.package?.name && a.package.name.toLowerCase() !== pkgName.toLowerCase()) continue;
    for (const r of a.ranges ?? []) {
      for (const ev of r.events ?? []) {
        if (ev.fixed) fixed.add(ev.fixed);
      }
    }
  }
  return Array.from(fixed);
}

export async function scanOsvPackages(input = {}) {
  const { packages = [], maxResults = 100 } = input;
  const limit = Math.max(1, Math.min(Number(maxResults) || 100, 1000));
  const pkgList = Array.isArray(packages) ? packages.filter((p) => p && p.name && p.ecosystem) : [];

  const results = [];

  for (const pkg of pkgList) {
    if (results.length >= limit) break;
    const payload = {
      package: {
        name: String(pkg.name).trim(),
        ecosystem: String(pkg.ecosystem).trim(),
      },
    };
    if (pkg.version && String(pkg.version).trim()) {
      payload.version = String(pkg.version).trim();
    }

    const response = await fetch(OSV_QUERY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'OSV-Package-Scanner-MCP/1.0',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const txt = await response.text().catch(() => '');
      throw new Error(`OSV.dev API error ${response.status}: ${txt.slice(0, 300)}`);
    }

    const data = await response.json();
    const vulns = data.vulns ?? [];

    for (const v of vulns) {
      const sev = (v.severity ?? []).map((s) => `${s.type}:${s.score}`);
      const refs = (v.references ?? []).map((r) => r.url).filter(Boolean).slice(0, 5);
      results.push({
        packageName: payload.package.name,
        ecosystem: payload.package.ecosystem,
        queriedVersion: payload.version ?? null,
        vulnId: v.id ?? null,
        aliases: v.aliases ?? [],
        summary: v.summary ?? null,
        details: v.details ? String(v.details).slice(0, 1500) : null,
        severity: sev,
        fixedVersions: extractFixedVersions(v.affected, payload.package.name),
        published: v.published ?? null,
        modified: v.modified ?? null,
        references: refs,
        osvUrl: v.id ? `https://osv.dev/vulnerability/${encodeURIComponent(v.id)}` : null,
      });
      if (results.length >= limit) break;
    }
  }

  return results;
}
