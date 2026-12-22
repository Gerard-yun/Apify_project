# Website SEO, Schema.org & Technical Audit Crawler (MCP)

Automated multi-page technical SEO auditor returning 0–100 `seoScore`, `A+` to `F` grades, severity-ranked `criticalIssues` vs `warningIssues`, cross-page duplicate `<title>` and `meta description` detection, JSON-LD Schema.org extraction, Core Web Vitals proxy signals, and root domain `robots.txt` / `sitemap.xml` health checks.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Pages | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Page SEO audited** (`page-audited`) | `$0.0015` | **`$1.50`** | Charged per webpage audited |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can audit **~3,300 pages**.

---

## What It Checks per Page

- **Scoring & Severity**: `seoScore` (0–100), `grade` (`A+` to `F`), `criticalIssues[]`, `warningIssues[]`, and `passedChecks[]`.
- **Cross-Page Duplicate Detection**: Flags `isDuplicateTitle` and `isDuplicateMetaDesc` across all crawled pages in a run.
- **On-Page & Indexability**: `<title>` length (30–65), meta description length (70–165), H1/H2/H3 counts, `canonical` + `canonicalMismatch`, `robots` (`noindex`), `viewport`, `lang`, `hreflangs[]`, and `favicon`.
- **Performance & CWV Proxy Signals**: `responseTimeMs`, `htmlSizeKb`, `textToHtmlRatioPct`, `renderBlockingScripts`, `stylesheetCount`, `imagesMissingAlt`, `lazyImagesPct`, and thin-content checks (`<300` words).
- **Structured Data & Social**: JSON-LD `schemaTypes[]`, OpenGraph (`hasOpenGraph`), and `twitterCard`.
- **Domain Health (`SUMMARY` in Key-Value Store)**: Checks root `robots.txt` and `sitemap.xml` plus site-wide average score, grade, and duplicate counts.

---

## Input Example

```json
{
  "startUrls": ["https://apify.com"],
  "crawlSubpages": true,
  "checkRobotsAndSitemap": true,
  "maxPages": 10,
  "maxConcurrency": 10,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

---

## Output Example (Verified Live Run)

```json
{
  "url": "https://apify.com/",
  "statusCode": 200,
  "isHttps": true,
  "seoScore": 92,
  "grade": "A",
  "responseTimeMs": 3720,
  "htmlSizeKb": 571.6,
  "textToHtmlRatioPct": 25.7,
  "isDuplicateTitle": false,
  "isDuplicateMetaDesc": false,
  "renderBlockingScripts": 1,
  "schemaTypes": ["Organization", "WebSite", "SoftwareApplication"],
  "criticalIssuesCount": 0,
  "warningIssuesCount": 2
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-seo-auditor": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/website-seo-audit-crawler-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-19-seo-site-audit-mcp).
