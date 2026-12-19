# npm & PyPI Package Downloads, OSV Security & Health Auditor Pro (MCP) — v2.0

**The only Apify Actor that audits npm + PyPI packages in parallel — with LIVE download metrics, real-time OSV vulnerability scanning, and a 0-100 health score you can actually act on.**

> **Stop installing packages blind.**
> Know the download velocity, security posture, and maintenance health of any package before you ship it.

---

## 🚀 Why This Actor?

Security tools like Snyk Advisor and Socket.dev are powerful — but they're siloed, expensive, and built for enterprise security teams, not developers making quick decisions. This Actor gives you **everything you need to audit a package in seconds**, across both ecosystems, in one call.

### v2.0 Killer Features

| Feature | What It Does | Why It Matters |
|---------|-------------|----------------|
| **📦 Unified npm + PyPI Auditing** | Parallel scanning of both ecosystems in one request | No more switching tools between JS and Python audits |
| **📈 LIVE PyPI Download Metrics** | Real-time weekly & monthly downloads via PyPIStats API — not npm | Python devs finally get download intelligence on par with npm |
| **🛡️ Real-Time OSV Vulnerability Scanning** | `knownVulnCount` & `knownVulnIds` from Google's OSV.dev database | Catch CVEs before they hit production — sourced from the industry-standard database |
| **💯 Health Score (0-100)** | Proprietary algorithm combining downloads, vulns, maintenance, and ecosystem signals | Single sortable number for your dependency review pipeline |
| **🏅 Health Grade (A+ to F)** | Letter grade mapping for quick visual triage | Spot the F-grades instantly in your `node_modules` or `requirements.txt` |
| **🔄 Maintenance Status** | `ACTIVE`, `STABLE`, `STALE`, or `DEPRECATED` | Know if a package is maintained, feature-frozen, abandoned, or deprecated |
| **📅 Days Since Last Publish** | Exact count of days since the latest version | Instant red flag if a "critical" package hasn't been updated in 400 days |
| **📘 TypeScript Types Detection** | `hasTypeScriptTypes` & `isEsm` for npm packages | Avoid the "no types" headache before it starts |
| **🐍 Python Requires Detection** | `pythonRequires` for PyPI packages | Know Python version compatibility without installing |
| **🔗 Full Dependencies Array** | Complete `dependencies[]` with version ranges | Audit the dependency tree, not just the leaf |
| **📋 SUMMARY Security Overview** | Aggregate vuln counts, grade distribution, and top-risk packages | Report-ready for security reviews and compliance audits |

---

## 📊 Comparison: This Actor vs. Alternatives

| Capability | **This Actor (v2.0)** | Socket.dev | Snyk Advisor | DIY Registry Scripts |
|------------|----------------------|------------|--------------|---------------------|
| Unified npm + PyPI | ✅ Parallel in one call | ❌ Separate tools | ❌ npm only | ⚠️ Custom code |
| LIVE PyPI download metrics | ✅ Weekly + monthly via PyPIStats | ❌ | ❌ | ⚠️ Custom scraping |
| npm download metrics | ✅ Via npm API | ⚠️ Basic | ✅ | ⚠️ Custom code |
| Real-time OSV vulnerability scan | ✅ Google OSV.dev | ⚠️ Proprietary DB | ⚠️ Snyk DB only | ⚠️ Custom integration |
| Health score (0-100) | ✅ Proprietary algorithm | ❌ | ❌ | ⚠️ Build your own |
| Health grade (A+ to F) | ✅ Visual triage | ❌ | ⚠️ Basic | ⚠️ Custom logic |
| Maintenance status classification | ✅ 4-tier system | ⚠️ Basic | ⚠️ Basic | ⚠️ Custom logic |
| Days since last publish | ✅ Exact count | ❌ | ✅ | ⚠️ Manual calc |
| TypeScript types detection | ✅ `hasTypeScriptTypes` | ❌ | ❌ | ⚠️ Custom check |
| ESM detection | ✅ `isEsm` | ❌ | ❌ | ⚠️ Custom check |
| Python requires detection | ✅ `pythonRequires` | ❌ | ❌ | ⚠️ Custom check |
| Full dependencies array | ✅ With version ranges | ⚠️ Limited | ✅ | ⚠️ Custom parsing |
| Executive SUMMARY | ✅ Included | ❌ | ❌ | ⚠️ Build your own |
| No monthly subscription | ✅ Pay per use | ❌ $100+/mo | ❌ $25+/mo | ⚠️ Free but maintenance cost |
| Platform usage fees | ✅ None | ❌ Yes | ❌ Yes | ⚠️ API costs |
| MCP-native setup | ✅ Claude Desktop / Cursor | ❌ | ❌ | ❌ |

**Bottom line:** This Actor replaces Socket.dev + Snyk Advisor + custom scripts for **$0.005 per start + $0.005 per package**, with no monthly lock-in.

---

## 💡 Concrete Examples

### Input: Audit a mixed JS + Python dependency list

```json
{
  "packages": [
    "express",
    "lodash",
    "react",
    "requests",
    "django",
    "numpy"
  ],
  "ecosystem": "both",
  "includeVulns": true,
  "includeDependencies": true,
  "sortBy": "healthScore",
  "sortDirection": "ASC"
}
```

### Output: Real data structure

```json
{
  "results": [
    {
      "name": "express",
      "ecosystem": "npm",
      "version": "4.18.2",
      "description": "Fast, unopinionated, minimalist web framework",
      "downloadsLastWeek": 48230000,
      "downloadsLastMonth": 198500000,
      "knownVulnCount": 2,
      "knownVulnIds": ["GHSA-r9hx-vV9p-qc59", "GHSA-34jh-p97f-mp38"],
      "healthScore": 72,
      "healthGrade": "B",
      "maintenanceStatus": "ACTIVE",
      "daysSinceLastPublish": 34,
      "hasTypeScriptTypes": false,
      "isEsm": false,
      "pythonRequires": null,
      "dependencies": [
        {"name": "accepts", "version": "^1.3.8"},
        {"name": "body-parser", "version": "^1.20.1"},
        {"name": "cookie", "version": "0.5.0"}
      ],
      "lastPublishDate": "2024-11-15T10:22:00Z",
      "license": "MIT",
      "repository": "https://github.com/expressjs/express"
    },
    {
      "name": "django",
      "ecosystem": "pypi",
      "version": "5.0.1",
      "description": "The web framework for perfectionists with deadlines.",
      "downloadsLastWeek": 12400000,
      "downloadsLastMonth": 52100000,
      "knownVulnCount": 0,
      "knownVulnIds": [],
      "healthScore": 96,
      "healthGrade": "A+",
      "maintenanceStatus": "ACTIVE",
      "daysSinceLastPublish": 12,
      "hasTypeScriptTypes": null,
      "isEsm": null,
      "pythonRequires": ">=3.10",
      "dependencies": [
        {"name": "asgiref", "version": ">=3.7"},
        {"name": "sqlparse", "version": ">=0.4.4"}
      ],
      "lastPublishDate": "2024-12-07T14:30:00Z",
      "license": "BSD-3-Clause",
      "repository": "https://github.com/django/django"
    }
  ],
  "SUMMARY": {
    "totalPackages": 6,
    "npmCount": 3,
    "pypiCount": 3,
    "totalKnownVulns": 4,
    "packagesWithVulns": 2,
    "averageHealthScore": 78.3,
    "gradeDistribution": {
      "A+": 2,
      "A": 1,
      "B": 1,
      "C": 1,
      "D": 1,
      "F": 0
    },
    "maintenanceBreakdown": {
      "ACTIVE": 5,
      "STABLE": 1,
      "STALE": 0,
      "DEPRECATED": 0
    },
    "topRiskPackages": ["lodash@4.17.21"]
  }
}
```

---

## 🔧 30-Second MCP Setup

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "package-auditor": {
      "command": "npx",
      "args": ["-y", "@apify/actor-mcp-client", "gerard_yun/npm-pypi-package-stats-mcp"]
    }
  }
}
```

Restart Claude Desktop. Done.

### Cursor / VS Code

Add to your MCP settings (`.cursor/mcp.json` or VS Code settings):

```json
{
  "mcp": {
    "servers": {
      "package-auditor": {
        "command": "npx",
        "args": ["-y", "@apify/actor-mcp-client", "gerard_yun/npm-pypi-package-stats-mcp"]
      }
    }
  }
}
```

**That's it.** Your AI assistant now has real-time package intelligence. Ask it:

> *"Audit all my Python dependencies for known vulnerabilities and find the ones with health grades below B"*

---

## 💰 Pricing

| Metric | Price |
|--------|-------|
| Actor start | $0.005 |
| Per package audited | $0.005 |
| Monthly subscription | **$0** |
| Platform usage fees | **$0** |

**Example:** Audit 1,000 packages = **$5.005**. No surprises.

---

## 🎯 Who Uses This?

- **Engineering Teams:** Vet dependencies before adding them to your stack
- **Security Engineers:** Rapid vulnerability triage across both ecosystems
- **DevRel & Community Managers:** Track package health in your ecosystem
- **Consultants & Agencies:** Quick audits for client codebases
- **Open Source Maintainers:** Monitor your packages' download trends and vuln status

---

## 🔗 Related Actors

- [GitHub Repository, Star Velocity & Developer Leads Intelligence Pro (MCP)](https://apify.com/gerard_yun/github-repo-developer-leads-mcp) — Repo momentum & breakout detection
- [LinkedIn Profile & Company Intelligence Pro (MCP)](https://apify.com/gerard_yun) — Developer lead enrichment

---

## 📝 Changelog

### v2.0 (2024-12-19)
- ✅ **Added:** Unified npm + PyPI parallel auditing
- ✅ **Added:** LIVE PyPI weekly & monthly download metrics via PyPIStats API
- ✅ **Added:** Real-time OSV.dev vulnerability scanning with `knownVulnCount` & `knownVulnIds`
- ✅ **Added:** Health score (0-100) and health grade (A+ to F)
- ✅ **Added:** Maintenance status classification (4 tiers)
- ✅ **Added:** Days since last publish metric
- ✅ **Added:** TypeScript types & ESM detection for npm
- ✅ **Added:** Python requires detection for PyPI
- ✅ **Added:** Full dependencies array with version ranges
- ✅ **Added:** SUMMARY security overview block
- ✅ **Improved:** Parallel execution for faster multi-package audits
- ✅ **Improved:** Error handling for deprecated/removed packages

### v1.0
- Initial release with basic npm download stats

---

## 📄 License & Support

This Actor is provided as-is for research and business intelligence purposes. Package data is sourced from public registry APIs (npm, PyPI, PyPIStats) and Google's OSV.dev database.

**Questions?** Open an issue on the [Apify Actor page](https://apify.com/gerard_yun/npm-pypi-package-stats-mcp) or reach out via Apify support.

---

*Built by [Gerard Yun](https://apify.com/gerard_yun) • Powered by Apify MCP • No monthly subscriptions, ever.*