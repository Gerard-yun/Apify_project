# Website Technical SEO, Schema.org & Core Web Vitals Auditor Pro (MCP) — v2.0

**Production-grade technical SEO auditing with site-wide grading, cross-page duplicate detection, and automated Core Web Vitals proxy analysis — all via one crawl.**

[![Apify Store](https://img.shields.io/badge/Apify_Store-v2.0-brightgreen)](https://apify.com/gerard_yun/website-seo-audit-crawler-mcp)
[![Pricing](https://img.shields.io/badge/Pricing-0.01%2Fstart%20%2B%200.01%2Fpage-blue)](https://apify.com/gerard_yun/website-seo-audit-crawler-mcp)

---

## 🚀 What's New in v2.0

| Feature | v1.x | **v2.0** |
|---------|------|----------|
| Grading | Basic pass/fail | **A+ to F site & page grades** with severity ranking |
| Issue Detection | Flat list | **criticalIssues vs warningIssues vs passedChecks** |
| Duplicate Detection | None | **Cross-page duplicate title & meta description detection** |
| Performance Signals | None | **responseTimeMs, htmlSizeKb, textToHtmlRatioPct** |
| Core Web Vitals | None | **renderBlockingScripts, lazyImagesPct** (CWV proxy signals) |
| Canonical Checks | Basic | **canonical self-match verification (canonicalMismatch)** |
| Schema.org | None | **Full JSON-LD extraction + hreflang analysis** |
| Content Analysis | None | **Thin content detection (<300 words)** |
| Domain Health | None | **robots.txt & sitemap.xml audit in SUMMARY** |

---

## 📋 What It Does

This Actor performs comprehensive technical SEO audits by crawling your site and analyzing:

- **On-page SEO:** Titles, meta descriptions, headings, canonical URLs
- **Core Web Vitals proxies:** Response time, HTML size, render-blocking resources, lazy loading
- **Schema.org structured data:** JSON-LD extraction and validation
- **International SEO:** hreflang tag analysis
- **Content quality:** Thin content detection, text-to-HTML ratio
- **Domain infrastructure:** robots.txt and sitemap.xml health

Every page receives a **letter grade (A+ to F)** with severity-ranked issues.

---

## 💰 Pricing (v2.0)

| Component | Rate | Notes |
|-----------|------|-------|
| Start | $0.01 | Per Actor run |
| Per page | $0.01 | Only successful pages charged |
| **1,000 pages** | **~$10.00** | No monthly subscription |
| Platform fees | **$0** | No Apify platform usage fees |

**No subscriptions. No lock-in. Pay only for what you audit.**

---

## 🆚 Comparison Table

| Feature | **This Actor v2.0** | Screaming Frog | Ahrefs |
|---------|---------------------|----------------|--------|
| **Pricing (1,000 pages)** | ~$10.00 | ~$259/yr | ~$99+/mo |
| **Site-wide grading** | ✅ A+ to F | ❌ | ⚠️ Partial |
| **Severity ranking** | ✅ critical/warning/passed | ❌ | ❌ |
| **Duplicate title detection** | ✅ Cross-page | ✅ Manual | ✅ |
| **CWV proxy signals** | ✅ Automated | ❌ | ❌ |
| **Canonical verification** | ✅ Self-match check | ✅ | ✅ |
| **Schema.org extraction** | ✅ JSON-LD | ✅ | ✅ |
| **hreflang analysis** | ✅ | ✅ | ✅ |
| **Thin content detection** | ✅ <300 words | ❌ | ❌ |
| **robots.txt audit** | ✅ Automated | ✅ | ✅ |
| **MCP integration** | ✅ Native | ❌ | ❌ |
| **No install required** | ✅ Cloud | ❌ Desktop | ❌ SaaS |

**Winner: This Actor v2.0** — automated grading + MCP integration + pay-per-use.

---

## 📖 Input Example

```json
{
  "startUrls": ["https://example.com"],
  "maxCrawlPages": 500,
  "includeSubdomains": false,
  "checkExternalLinks": true,
  "gradeThresholds": {
    "A": 90,
    "B": 75,
    "C": 60,
    "D": 45
  },
  "thinContentThreshold": 300,
  "checkRobotsTxt": true,
  "checkSitemap": true
}
```

### Input Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `startUrls` | array | *required* | URLs to audit |
| `maxCrawlPages` | number | 100 | Maximum pages to analyze |
| `includeSubdomains` | boolean | false | Crawl subdomains of start URL |
| `checkExternalLinks` | boolean | true | Verify outbound links |
| `gradeThresholds` | object | `{A:90, B:75, C:60}` | Custom grading thresholds |
| `thinContentThreshold` | number | 300 | Word count below = thin content |
| `checkRobotsTxt` | boolean | true | Audit robots.txt |
| `checkSitemap` | boolean | true | Audit sitemap.xml |

---

## 📤 Output Example

### Per-Page Audit Result (Dataset Item)

```json
{
  "url": "https://example.com/products/widget",
  "grade": "A",
  "score": 92,
  "criticalIssues": [],
  "warningIssues": [
    {
      "code": "MISSING_OG_IMAGE",
      "message": "No og:image meta tag found",
      "severity": "warning"
    }
  ],
  "passedChecks": [
    "TITLE_PRESENT",
    "TITLE_LENGTH_OPTIMAL",
    "META_DESCRIPTION_PRESENT",
    "CANONICAL_SELF_MATCH",
    "H1_PRESENT",
    "SCHEMA_ORG_VALID"
  ],
  "metrics": {
    "responseTimeMs": 142,
    "htmlSizeKb": 34.2,
    "textToHtmlRatioPct": 18.5,
    "wordCount": 847,
    "renderBlockingScripts": 2,
    "lazyImagesPct": 66.7
  },
  "seo": {
    "title": "Widget Pro - Advanced Features | Example",
    "titleLength": 42,
    "metaDescription": "Discover advanced features of Widget Pro...",
    "metaDescriptionLength": 155,
    "canonical": "https://example.com/products/widget",
    "canonicalMismatch": false,
    "h1": ["Widget Pro Advanced Features"],
    "h2": ["Installation", "Configuration", "API Reference"],
    "hreflang": ["en", "es", "de"],
    "schemaOrg": [
      {
        "type": "Product",
        "valid": true,
        "properties": ["name", "description", "offers", "aggregateRating"]
      }
    ]
  },
  "scrapedAt": "2025-12-19T00:00:00.000Z"
}
```

### SUMMARY Record (Key-Value Store)

```json
{
  "siteGrade": "A-",
  "siteScore": 88,
  "totalPages": 127,
  "gradeDistribution": {"A": 45, "B": 52, "C": 21, "D": 7, "F": 2},
  "criticalIssueCount": 14,
  "warningIssueCount": 89,
  "passedCheckCount": 847,
  "duplicateTitles": [
    {"title": "Untitled", "count": 12, "urls": ["/blog/old-post-1", "/blog/old-post-2"]}
  ],
  "duplicateMetaDescriptions": [
    {"description": "Example.com is a leading provider...", "count": 8}
  ],
  "thinContentPages": 23,
  "robotsTxt": {
    "present": true,
    "valid": true,
    "issues": [],
    "sitemaps": ["https://example.com/sitemap.xml"]
  },
  "sitemapXml": {
    "present": true,
    "valid": true,
    "urlCount": 134,
    "issues": []
  },
  "avgResponseTimeMs": 187,
  "avgHtmlSizeKb": 42.1,
  "renderBlockingScriptCount": 156,
  "avgLazyImagesPct": 54.3
}
```

---

## 🔧 30-Second MCP Setup (Claude Desktop / Cursor)

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "seo-audit-pro": {
      "command": "npx",
      "args": ["-y", "@apify/client", "call", "gerard_yun/website-seo-audit-crawler-mcp"],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "seo-audit-pro": {
      "command": "npx",
      "args": ["-y", "@apify/client", "call", "gerard_yun/website-seo-audit-crawler-mcp"],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

**That's it.** Ask your AI assistant: *"Audit example.com for technical SEO issues"* — done.

---

## 🎯 Use Cases

### For SEO Agencies
- Client audits with white-label grading reports
- Competitive analysis: grade competitor sites
- Identify duplicate content issues before Google does

### For Developers
- CI/CD integration: fail builds on critical SEO issues
- Pre-launch checks for staging environments
- Monitor Core Web Vitals proxies over time

### For Content Teams
- Find thin content (<300 words) needing expansion
- Identify duplicate titles/meta descriptions
- Validate Schema.org implementation

---

## 🔑 Key Features Deep Dive

### 1. A+ to F Grading System
Every page and the site overall receives a letter grade based on:
- Critical issues (heavy penalty)
- Warning issues (moderate penalty)
- Passed checks (bonus points)

Customize thresholds via `gradeThresholds` input.

### 2. Severity-Ranked Issue Detection
Issues are categorized:
- **criticalIssues:** Block indexing or cause ranking penalties
- **warningIssues:** Best practice violations, may impact SEO
- **passedChecks:** Confirmed healthy elements

### 3. Cross-Page Duplicate Detection
Automatically finds:
- Duplicate `<title>` tags across pages
- Duplicate meta descriptions
- Reports count and affected URLs

### 4. Core Web Vitals Proxy Signals
Without JavaScript execution:
- `responseTimeMs` — server response time
- `htmlSizeKb` — page weight
- `renderBlockingScripts` — scripts in `<head>`
- `lazyImagesPct` — percentage of images with lazy loading

### 5. Canonical Self-Match Verification
Detects `canonicalMismatch` — when a page's canonical URL doesn't match its own URL. Critical for avoiding indexation issues.

### 6. Thin Content Detection
Flags pages with word count below threshold (default: 300 words). Configurable via `thinContentThreshold`.

### 7. Domain Infrastructure Audit
Automatically checks:
- `robots.txt` presence, validity, and sitemap references
- `sitemap.xml` presence, validity, and URL count

---

## 📊 Metrics Reference

### Per-Page Metrics

| Metric | Description | Good Range |
|--------|-------------|------------|
| `responseTimeMs` | Server response time | <200ms |
| `htmlSizeKb` | HTML document size | <50KB |
| `textToHtmlRatioPct` | Content-to-code ratio | >15% |
| `wordCount` | Visible text words | >300 |
| `renderBlockingScripts` | Scripts blocking render | 0 |
| `lazyImagesPct` | Images with lazy loading | >80% |

### SEO Checks

| Check | Description |
|-------|-------------|
| `TITLE_PRESENT` | Page has title tag |
| `TITLE_LENGTH_OPTIMAL` | Title 30-60 characters |
| `META_DESCRIPTION_PRESENT` | Page has meta description |
| `META_DESCRIPTION_LENGTH` | Description 120-160 chars |
| `CANONICAL_SELF_MATCH` | Canonical matches page URL |
| `H1_PRESENT` | Page has H1 tag |
| `SCHEMA_ORG_VALID` | JSON-LD validates |

---

## 🚀 Quick Start

1. **Install via Apify:** [gerard_yun/website-seo-audit-crawler-mcp](https://apify.com/gerard_yun/website-seo-audit-crawler-mcp)
2. **Get your API token:** [console.apify.com](https://console.apify.com) → Settings → API
3. **Run via MCP or API:**
   ```bash
   curl -X POST "https://api.apify.com/v2/acts/gerard_yun~website-seo-audit-crawler-mcp/runs" \
     -H "Authorization: Bearer ***" \
     -H "Content-Type: application/json" \
     -d '{"startUrls": ["https://example.com"], "maxCrawlPages": 100}'
   ```

---

## 📚 Related Actors

- **LLM-Ready Web to Markdown, RAG Chunker** — Transform sites into RAG-ready content
- **Web Scraper Pro** — General-purpose website scraping

---

## 📄 License & Support

MIT License. Built by [gerard_yun](https://apify.com/gerard_yun).

**Issues?** Open a ticket on the [Apify Actor page](https://apify.com/gerard_yun/website-seo-audit-crawler-mcp).

---

*v2.0 — Released December 2025*