# GitHub Repository, Stars, Releases & Tech Signals API (MCP)

Search GitHub repositories with breakout **star velocity (`starsPerDay`)**, 0–100 `momentumScore`, `activityStatus` (`HYPER_ACTIVE` ≤7d, `ACTIVE` ≤30d, `MAINTAINED`, `STALE`), `forkToStarRatioPct`, `hasCommercialHomepage` (distinguishing startups with real websites from plain GitHub pages), and `createdAfter` filtering for VC deal-sourcing and DevTool sales.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Repos | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Repo extracted** (`repo-extracted`) | `$0.0008` | **`$0.80`** | Charged per repository returned |

- **No monthly subscription** and **no extra platform compute fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can extract **~6,200 repositories**.

---

## Input Example

```json
{
  "query": "mcp server",
  "language": "",
  "minStars": 50,
  "createdAfter": "",
  "excludeArchived": true,
  "sortBy": "stars",
  "maxResults": 30
}
```

---

## Output Example (Verified Live Run)

```json
{
  "fullName": "punkpeye/awesome-mcp-servers",
  "owner": "punkpeye",
  "ownerType": "User",
  "stars": 52000,
  "forks": 12100,
  "starsPerDay": 132.82,
  "momentumScore": 85,
  "activityStatus": "HYPER_ACTIVE",
  "daysSinceLastPush": 2,
  "forkToStarRatioPct": 23.3,
  "hasCommercialHomepage": true,
  "htmlUrl": "https://github.com/punkpeye/awesome-mcp-servers"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-github-intel": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/github-repo-developer-leads-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-26-github-repo-intel).
