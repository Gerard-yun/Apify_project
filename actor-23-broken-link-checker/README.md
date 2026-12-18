# Website Broken Link (404), Redirect Chain & SEO Link Equity Auditor Pro (MCP) — v2.0

> **Apify Actor ID:** `gerard_yun/website-broken-link-redirect-checker-mcp`
> **Version:** 2.0 | **Released:** December 2026 | **Status:** Live on Apify Store

Stop paying for desktop crawlers that time out on large sites. This MCP Actor performs true hop-by-hop redirect chain tracing, broken link detection, and link equity auditing — from anywhere Claude or Cursor runs. Built for SEO professionals who need **accuracy without subscription lock-in**.

**Pay only for what you scan.** $0.01/start + $0.006/link. No monthly subscription. No platform usage fees.

---

## Why v2.0 Changes Everything

The v1.x Actor checked single URLs for 404s. **v2.0 is a full link-intelligence engine** with redirect chain tracing, loop detection, multi-page crawling, and executive SEO scoring.

### 🎯 Killer Features — v2.0

| Feature | What It Does | Why It Matters |
|---------|--------------|----------------|
| **True Hop-by-Hop Redirect Chain Tracing** | Outputs `redirectHops` count + full `redirectChain[]` array with exact HTTP status codes (301, 302, 307, 308) and every intermediate URL | See the *complete path* a link takes. Identify chain bloat, mixed 301/302 patterns, and temporary redirects leaking link equity. |
| **Redirect Loop Detection** | Boolean `hasRedirectLoop` flag + loop path visualization | Instantly identify infinite redirect loops that waste crawl budget and frustrate users. |
| **Multi-Page Site Crawl** | `maxPagesToScan` configurable up to 100 pages with same-domain discovery | Audit entire site sections without leaving your MCP client. No desktop app required. |
| **Severity Classification Engine** | Every link classified: `CRITICAL_BROKEN`, `WARNING_REDIRECT_CHAIN`, `WARNING_TEMP_302`, `WARNING_MIXED_HTTP`, `INFO_REDIRECT_301`, `OK` | Prioritize fixes by business impact. CRITICAL_BROKEN = immediate action. WARNING = schedule remediation. |
| **Mixed HTTP Content Detection** | Flags HTTPS pages linking to HTTP resources (`WARNING_MIXED_HTTP`) | Identify security warnings and SEO penalties from insecure content mixing. |
| **Rel/Nofollow Tracking** | Tracks `rel="nofollow"`, `rel="sponsored"`, `rel="ugc"` attributes on every link | Understand link equity flow and identify unnatural linking patterns. |
| **Link Filter Modes** | `linkFilter`: `all`, `internal`, `external` | Focus on broken internal links, external link equity leaks, or comprehensive audit. |
| **Executive SUMMARY + Link Health Score** | 0–100 `linkHealthScore` with breakdown by severity tier | Board-ready reporting. Know your site's link health in one number. |

---

## How It Compares

| Capability | **This Actor v2.0** | Screaming Frog | Dead Link Checker |
|------------|---------------------|----------------|-------------------|
| **Starting price** | **$0.01/start + $0.006/link** | $259/year (Desktop) | $9.95/month or $99/year |
| **Monthly subscription** | ❌ None | ✅ Required for full features | ✅ Required |
| **Platform usage fees** | ❌ None | ✅ Crawl limit enforced | ✅ Link limit enforced |
| **Hop-by-hop redirect chains** | ✅ Full `redirectChain[]` with status codes | Partial (shows final URL) | ❌ Final URL only |
| **Redirect loop detection** | ✅ Native `hasRedirectLoop` flag | Manual identification | ❌ Not supported |
| **Severity classification** | ✅ 6-tier system (CRITICAL → OK) | Basic pass/fail | Basic pass/fail |
| **Mixed HTTP detection** | ✅ `WARNING_MIXED_HTTP` classification | Requires custom config | ❌ Not supported |
| **Link equity scoring** | ✅ 0–100 `linkHealthScore` | ❌ | ❌ |
| **Nofollow/sponsored tracking** | ✅ Full attribute tracking | ✅ (paid tier) | ❌ |
| **MCP native (Claude/Cursor)** | ✅ 30-second setup | ❌ Desktop app required | ❌ Web UI required |
| **No-code webhook output** | ✅ n8n/Slack/HTTP ready | ❌ Export required | ❌ Manual export |
| **Pay-per-use, no commitment** | ✅ | ❌ | ❌ |
| **Max pages per scan** | 100 (configurable) | 500 (free) / Unlimited (paid) | Unlimited (paid) |

**Bottom line:** Screaming Frog requires a desktop install and $259/year for full features. Dead Link Checker charges monthly for basic 404 detection. This Actor gives you **deeper redirect intelligence** (hop-by-hop chains, loop detection, equity scoring) at **$0.006 per link** with no subscription and no software to install.

---

## Concrete Examples

### Input (JSON)

```json
{
  "url": "https://example.com/blog/seo-guide",
  "options": {
    "maxPagesToScan": 50,
    "linkFilter": "all",
    "detectRedirectLoops": true,
    "trackNofollow": true
  }
}
```

### Output (JSON)

```json
{
  "scanSummary": {
    "url": "https://example.com/blog/seo-guide",
    "pagesScanned": 50,
    "totalLinksFound": 312,
    "linkHealthScore": 78,
    "scoreBreakdown": {
      "CRITICAL_BROKEN": 3,
      "WARNING_REDIRECT_CHAIN": 12,
      "WARNING_TEMP_302": 8,
      "WARNING_MIXED_HTTP": 2,
      "INFO_REDIRECT_301": 45,
      "OK": 242
    }
  },
  "links": [
    {
      "sourceUrl": "https://example.com/blog/seo-guide",
      "linkUrl": "https://broken-resource.com/image.png",
      "linkType": "EXTERNAL",
      "status": "CRITICAL_BROKEN",
      "httpStatus": 404,
      "text": "Download SEO Checklist",
      "attributes": [],
      "recommendation": "Remove or update this link. Broken external links harm user experience and SEO."
    },
    {
      "sourceUrl": "https://example.com/blog/seo-guide",
      "linkUrl": "https://old-domain.com/seo-tools",
      "linkType": "EXTERNAL",
      "status": "WARNING_REDIRECT_CHAIN",
      "httpStatus": null,
      "redirectHops": 3,
      "redirectChain": [
        { "url": "https://old-domain.com/seo-tools", "status": 301 },
        { "url": "https://middleman-redirect.com/track", "status": 302 },
        { "url": "https://new-seo-tools.com/best", "status": 301 }
      ],
      "hasRedirectLoop": false,
      "recommendation": "Consolidate to single 301 redirect. Multiple hops dilute link equity and slow page load."
    },
    {
      "sourceUrl": "https://example.com/blog/seo-guide",
      "linkUrl": "http://insecure-cdn.com/resource.js",
      "linkType": "EXTERNAL",
      "status": "WARNING_MIXED_HTTP",
      "httpStatus": 200,
      "text": "Load analytics script",
      "attributes": [],
      "recommendation": "Upgrade to HTTPS. Mixed content triggers browser security warnings and hurts SEO."
    },
    {
      "sourceUrl": "https://example.com/blog/seo-guide",
      "linkUrl": "https://partner-site.com/affiliate",
      "linkType": "EXTERNAL",
      "status": "OK",
      "httpStatus": 200,
      "text": "Check our partners",
      "attributes": ["rel=nofollow"],
      "recommendation": null
    }
  ],
  "redirectLoops": [],
  "executiveSummary": {
    "overallHealth": "GOOD",
    "criticalIssues": 3,
    "redirectChainsDetected": 12,
    "averageRedirectHops": 1.4,
    "topRecommendation": "Fix 3 CRITICAL_BROKEN links immediately. Consolidate 12 multi-hop redirects to single 301s to preserve link equity."
  }
}
```

---

## 30-Second MCP Setup (Claude Desktop / Cursor)

Add this to your MCP configuration and you're live in 30 seconds:

```json
{
  "mcpServers": {
    "broken-link-auditor": {
      "command": "npx",
      "args": ["-y", "@apify/actor-mcp", "gerard_yun/website-broken-link-redirect-checker-mcp"],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

**That's it.** Claude Desktop or Cursor now has full link-intelligence capabilities. Ask:

> *"Scan example.com for broken links and redirect chains. Show me the link health score and any CRITICAL issues."*

---

## Use Cases

- **SEO Audits:** Identify broken links, redirect chains, and link equity leaks before they impact rankings.
- **Site Migrations:** Verify redirect maps are correct after domain moves or URL structure changes.
- **Content Maintenance:** Find dead resources in old blog posts and update or remove them.
- **Competitor Analysis:** Audit competitor sites for broken links (they can't fix what they don't see).
- **Client Reporting:** Generate white-label SEO reports with 0–100 link health scores.
- **Pre-Launch QA:** Catch broken links before launching new pages or campaigns.

---

## Pricing

| Metric | Rate |
|--------|------|
| **Actor start** | $0.01 |
| **Per link scanned** | $0.006 |
| **Monthly subscription** | $0 |
| **Platform usage fees** | $0 |

**Example:** Audit a 50-page site with ~300 links = **$1.81 total** — vs. $259/year for Screaming Frog or $9.95/month for Dead Link Checker with fewer insights.

---

## Tech Specs

- **Runtime:** Node.js 20+ on Apify cloud
- **Concurrency:** Up to 20 parallel link checks per page (configurable)
- **Proxy:** Rotating residential proxies to avoid IP blocks
- **Timeout Handling:** Graceful degradation on slow/unresponsive links
- **Output Formats:** JSON (default), CSV export available
- **Webhook Support:** Native HTTP POST on completion for n8n, Slack, Discord, custom endpoints

---

## Quick Start

1. **Get your Apify token:** [console.apify.com](https://console.apify.com) → Settings → API
2. **Install via MCP** (see 30-second setup above) or use the Apify API directly
3. **Submit URL** with optional `maxPagesToScan` and `linkFilter` options
4. **Receive normalized JSON** with severity classifications, redirect chains, and link health score

---

## Understanding the Output

### Severity Levels

| Level | Meaning | Action |
|-------|---------|--------|
| `CRITICAL_BROKEN` | Link returns 404/410 or connection failed | Fix immediately — these hurt UX and SEO |
| `WARNING_REDIRECT_CHAIN` | 2+ hops to final destination | Consolidate to single 301 redirect |
| `WARNING_TEMP_302` | Temporary redirect (302/307) used where permanent intended | Change to 301 if permanent |
| `WARNING_MIXED_HTTP` | HTTPS page linking to HTTP resource | Upgrade to HTTPS |
| `INFO_REDIRECT_301` | Single permanent redirect (normal) | No action required |
| `OK` | Link resolves successfully (200) | No action required |

### Link Health Score (0–100)

- **90–100:** Excellent. Minimal broken links, clean redirect patterns.
- **70–89:** Good. Some issues to address, but no critical problems.
- **50–69:** Fair. Multiple warnings, some broken links need attention.
- **0–49:** Poor. Critical broken links or redirect issues impacting SEO/UX.

---

## Support & Feedback

- **Apify Store:** [gerard_yun/website-broken-link-redirect-checker-mcp](https://apify.com/gerard_yun/website-broken-link-redirect-checker-mcp)
- **Issues:** Report via Apify Actor issues tab
- **Custom crawl configurations:** Contact via Apify for enterprise needs

---

**Built for SEO professionals. Priced for fairness. No subscription traps.**