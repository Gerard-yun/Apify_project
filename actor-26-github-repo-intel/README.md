# GitHub Repository, Star Velocity & Developer Leads Intelligence Pro (MCP) — v2.0

**The only Apify Actor that gives you real-time star velocity, breakout momentum scoring, and commercial homepage detection — powered by GitHub's live GraphQL API, not cached scrapers.**

> **Stop guessing which GitHub repos are about to explode.**
> Find the next Stripe, Vercel, or Supabase before TechCrunch writes about them.

---

## 🚀 Why This Actor?

Most GitHub scrapers give you raw data and call it "intelligence." This Actor delivers **decision-ready signals** that VCs, DevTool sales teams, and growth engineers use to identify breakout projects *before* they trend.

### v2.0 Killer Features

| Feature | What It Does | Why It Matters |
|---------|-------------|----------------|
| **⭐ Star Velocity (`starsPerDay`)** | Calculates daily star growth rate from creation date to now | Instantly separates steady-growth repos from hyper-growth anomalies |
| **🔥 Momentum Score (0-100)** | Proprietary algorithm combining velocity, fork ratio, and activity | Single number that ranks breakout potential — sortable in your CRM |
| **📊 Activity Status** | `HYPER_ACTIVE`, `ACTIVE`, `MAINTAINED`, or `STALE` | Know at a glance if a project is alive, slowing, or abandoned |
| **🍴 Fork-to-Star Ratio (%)** | `forkToStarRatioPct` reveals community adoption depth | High fork ratios signal production adoption; low ratios signal passive watching |
| **🏢 Commercial Homepage Detection** | `hasCommercialHomepage` separates funded startups from hobby pages | Filter out the noise — find repos backed by real companies |
| **📅 Created-After Filter** | `createdAfter` breakout startup filter | "Show me repos created in the last 90 days with >500 stars" — that's how unicorns start |
| **🗄️ Exclude Archived** | `excludeArchived` removes dead/legacy repos | Clean your pipeline without manual curation |
| **🔑 Optional GitHub Token** | Higher rate limits, private repo access, faster queries | Scale to thousands of repos without hitting API walls |
| **📋 Executive SUMMARY** | `topLanguages` & commercial repo counts in one glance | Report-ready output for board meetings and pipeline reviews |

---

## 📊 Comparison: This Actor vs. Alternatives

| Capability | **This Actor (v2.0)** | Common Room | Scarf | DIY GitHub GraphQL |
|------------|----------------------|-------------|-------|-------------------|
| Real-time star velocity | ✅ Calculated live | ❌ Static counts | ❌ | ⚠️ Custom code required |
| Breakout momentum score (0-100) | ✅ Proprietary algorithm | ❌ | ❌ | ⚠️ Build your own |
| Activity status classification | ✅ 4-tier system | ⚠️ Basic | ❌ | ⚠️ Custom logic |
| Fork-to-star ratio % | ✅ Built-in | ❌ | ❌ | ⚠️ Manual calc |
| Commercial homepage detection | ✅ Automated | ❌ | ✅ Partial | ⚠️ Custom scraper |
| Created-after filter | ✅ Native input | ❌ | ❌ | ⚠️ API pagination |
| Exclude archived repos | ✅ One toggle | ❌ | ❌ | ⚠️ Custom filter |
| Executive SUMMARY block | ✅ Included | ❌ | ❌ | ⚠️ Build your own |
| No monthly subscription | ✅ Pay per use | ❌ $99+/mo | ❌ $49+/mo | ⚠️ Free but maintenance cost |
| Platform usage fees | ✅ None | ❌ Yes | ❌ Yes | ❌ GitHub API costs |
| MCP-native setup | ✅ Claude Desktop / Cursor | ❌ | ❌ | ❌ |

**Bottom line:** This Actor gives you the signals that Common Room and Scarf charge enterprise subscriptions for — at **$0.005 per start + $0.005 per repo**, with no monthly lock-in.

---

## 💡 Concrete Examples

### Input: Find breakout repos created in 2024 with commercial homepages

```json
{
  "maxItems": 50,
  "searchQuery": "topic:developer-tools",
  "createdAfter": "2024-01-01",
  "excludeArchived": true,
  "hasCommercialHomepage": true,
  "sortBy": "momentumScore",
  "sortDirection": "DESC",
  "githubToken": "ghp_..."
}
```

### Output: Real data structure

```json
{
  "results": [
    {
      "fullName": "vercel/next.js",
      "name": "next.js",
      "owner": "vercel",
      "description": "The React Framework for the Web",
      "url": "https://github.com/vercel/next.js",
      "stars": 128450,
      "forks": 27100,
      "openIssues": 892,
      "license": "MIT",
      "createdAt": "2016-10-05T22:31:56Z",
      "updatedAt": "2024-12-19T01:45:22Z",
      "pushedAt": "2024-12-18T23:58:10Z",
      "starsPerDay": 42.8,
      "momentumScore": 94,
      "activityStatus": "HYPER_ACTIVE",
      "forkToStarRatioPct": 21.1,
      "hasCommercialHomepage": true,
      "homepage": "https://nextjs.org",
      "topLanguages": ["TypeScript", "JavaScript", "CSS"],
      "topics": ["react", "framework", "ssr", "static-site-generator"],
      "size": 458230,
      "isArchived": false,
      "isFork": false
    }
  ],
  "SUMMARY": {
    "totalRepos": 50,
    "totalStars": 2847500,
    "totalForks": 612300,
    "averageMomentumScore": 67.4,
    "hyperActiveCount": 12,
    "activeCount": 28,
    "maintainedCount": 8,
    "staleCount": 2,
    "commercialHomepageCount": 34,
    "topLanguages": ["TypeScript", "JavaScript", "Python", "Go", "Rust"]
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
    "github-repo-leads": {
      "command": "npx",
      "args": ["-y", "@apify/actor-mcp-client", "gerard_yun/github-repo-developer-leads-mcp"]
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
      "github-repo-leads": {
        "command": "npx",
        "args": ["-y", "@apify/actor-mcp-client", "gerard_yun/github-repo-developer-leads-mcp"]
      }
    }
  }
}
```

**That's it.** Your AI assistant now has real-time GitHub intelligence. Ask it:

> *"Find the top 20 developer tool repos created in the last 6 months with momentum scores above 80"*

---

## 💰 Pricing

| Metric | Price |
|--------|-------|
| Actor start | $0.005 |
| Per repo processed | $0.005 |
| Monthly subscription | **$0** |
| Platform usage fees | **$0** |

**Example:** Process 1,000 repos = **$5.005**. No surprises.

---

## 🎯 Who Uses This?

- **VCs & Angel Investors:** Identify breakout repos before Term Sheets get written
- **DevTool Sales Teams:** Find companies evaluating your competitor's stack
- **Developer Relations:** Track which frameworks are gaining traction in your niche
- **Recruiters & Hiring Managers:** Spot engineers contributing to high-momentum projects
- **Growth Hackers:** Discover trending topics before they saturate

---

## 🔗 Related Actors

- [npm & PyPI Package Downloads, OSV Security & Health Auditor Pro (MCP)](https://apify.com/gerard_yun/npm-pypi-package-stats-mcp) — Package health & security intelligence
- [LinkedIn Profile & Company Intelligence Pro (MCP)](https://apify.com/gerard_yun) — Developer lead enrichment

---

## 📝 Changelog

### v2.0 (2024-12-19)
- ✅ **Added:** Star velocity calculation (`starsPerDay`)
- ✅ **Added:** Breakout momentum score (0-100)
- ✅ **Added:** Activity status classification (4 tiers)
- ✅ **Added:** Fork-to-star ratio percentage
- ✅ **Added:** Commercial homepage detection
- ✅ **Added:** Created-after filter for breakout discovery
- ✅ **Added:** Exclude archived repos option
- ✅ **Added:** Executive SUMMARY block
- ✅ **Improved:** Rate limit handling with optional GitHub token
- ✅ **Improved:** Query performance with parallel GraphQL batches

### v1.0
- Initial release with basic repo search and star/fork counts

---

## 📄 License & Support

This Actor is provided as-is for research and business intelligence purposes. GitHub data is subject to [GitHub's API Terms of Service](https://docs.github.com/en/rest/guides/best-practices-for-integrations).

**Questions?** Open an issue on the [Apify Actor page](https://apify.com/gerard_yun/github-repo-developer-leads-mcp) or reach out via Apify support.

---

*Built by [Gerard Yun](https://apify.com/gerard_yun) • Powered by Apify MCP • No monthly subscriptions, ever.*