# npm & PyPI Package Downloads, Dependencies & Health API (MCP)

Audit **npm** and **PyPI** packages in parallel with weekly/monthly download metrics (using official npm Registry API + **PyPIStats** for Python), real-time **Google OSV.dev** vulnerability scanning (`knownVulnCount`, `knownVulnIds`), `A+` to `F` health grades, maintenance status (`ACTIVE`/`STABLE`/`STALE`/`DEPRECATED`), TypeScript/ESM indicators, and dependency lists.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Packages | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Package audited** (`package-extracted`) | `$0.0008` | **`$0.80`** | Charged per package audited |

- **No monthly subscription** and **no extra platform compute fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can audit **~6,200 packages**.

---

## Input Example

```json
{
  "npmPackages": ["apify", "crawlee", "openai"],
  "pypiPackages": ["fastapi", "pydantic"],
  "checkSecurityVulns": true
}
```

---

## Output Example (Verified Live Run)

```json
{
  "ecosystem": "PyPI",
  "name": "pydantic",
  "latestVersion": "2.11.4",
  "healthScore": 93,
  "healthGrade": "A+",
  "maintenanceStatus": "ACTIVE",
  "isDeprecated": false,
  "weeklyDownloads": 308258562,
  "knownVulnCount": 0,
  "knownVulnIds": [],
  "license": "MIT",
  "registryUrl": "https://pypi.org/project/pydantic/"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-package-health": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/npm-pypi-package-stats-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-27-npm-pypi-package-intel).
