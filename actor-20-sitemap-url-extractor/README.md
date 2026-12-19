# Sitemap, Gzip (.xml.gz), Robots.txt & URL Taxonomy Extractor Pro (MCP) — v2.0

> **Discover, decompress, and classify every URL on any website in seconds.** No monthly subscription. No platform usage fees. Pay only for what you use.

**Actor:** [`gerard_yun/sitemap-rss-url-extractor-mcp`](https://apify.com/gerard_yun/sitemap-rss-url-extractor-mcp)

---

## 🚀 What Makes v2.0 Unbeatable?

Most sitemap extractors give you a flat list of URLs. v2.0 transforms raw XML sitemaps into **actionable intelligence** — complete with content-type taxonomy, freshness tracking, path-depth analysis, and executive summaries — so your teams can prioritize content strategy without writing a single line of code.

| Killer Feature | Why It Matters |
|---|---|
| **Automatic robots.txt Sitemap discovery & Disallow extraction** | Instantly knows where all sitemaps live and what pages are blocked — no manual scanning |
| **Recursive sitemap index crawling** | Follows nested index → sitemap chains automatically, no matter how deep |
| **Native .xml.gz Gzip decompression** | Handles compressed sitemaps out of the box — no external dependencies |
| **Automatic URL content-type taxonomy** | Tags every URL as blog, docs, product, category, pricing, or legal — using topSection + pathDepth heuristics |
| **Freshness tracking** | `daysSinceModified`, `isRecentlyUpdated` (≤30 days), `sortByLastmod` — find stale content in one pass |
| **Rich metadata extraction** | `imageCount` per page, `news:title` for Google News eligibility, lastmod, changefreq, priority |
| **includePathSubstring & excludePathPatterns filters** | Surgical precision — slice by path, exclude regex patterns, zero noise |
| **Executive SUMMARY output** | Top sections breakdown, total URL counts by type, freshness distribution — ready for your dashboard |

---

## 📊 How It Compares

| Capability | This Actor (v2.0) | Screaming Frog (DIY) | Custom Python Script |
|---|:---:|:---:|:---:|
| Cost per 1,000 URLs | **$3.00** | ~$0 (but you build & maintain) | ~$0 (but you build & maintain) |
| Monthly subscription | **$0** | $0–$259/mo (desktop license) | $0 |
| Platform usage fees | **$0** | N/A | $0 |
| robots.txt auto-discovery | ✅ | ✅ (paid crawl) | ❌ |
| Gzip .xml.gz native support | ✅ | ❌ | ⚠️ (depends on code) |
| Recursive index crawling | ✅ | ⚠️ (manual config) | ⚠️ (depends on code) |
| Content-type auto-tagging | ✅ | ❌ | ⚠️ (depends on code) |
| Freshness / lastmod analysis | ✅ | ⚠️ (basic) | ⚠️ (depends on code) |
| Executive summary output | ✅ | ❌ | ⚠️ (depends on code) |
| Maintenance burden | **None** | High (config, updates) | High (code, dependencies) |
| Time to first result | **Seconds** | Minutes | Minutes to hours |

**Bottom line:** This Actor gives you Screaming Frog-level discovery plus taxonomy intelligence at **$0.005 per start + $0.003 per URL** — with zero monthly commitment.

---

## 💰 Transparent Pricing

| Item | Price |
|---|---|
| **Per start** | $0.005 |
| **Per URL extracted** | $0.003 |
| **Monthly subscription** | **$0** |
| **Platform usage fees** | **$0** |
| **Cost for 1,000 URLs** | **$3.00** |

No surprises. No lock-in. Cancel anytime.

---

## 🔧 Input Examples

### Basic — crawl a single sitemap

```json
{
  "startUrls": ["https://example.com/sitemap.xml"],
  "maxRequestsPerMinute": 50
}
```

### Advanced — robots.txt discovery + filters + taxonomy

```json
{
  "startUrls": ["https://example.com"],
  "discoverSitemapsFromRobots": true,
  "maxRequestsPerMinute": 100,
  "includePathSubstring": "/blog/",
  "excludePathPatterns": ["/tag/", "/author/", "/wp-content/"],
  "trackFreshness": true,
  "recentDaysThreshold": 30,
  "extractImageCount": true,
  "extractNewsTitle": true,
  "outputTaxonomy": true,
  "summaryOutput": true
}
```

### Recursive index with custom filters

```json
{
  "startUrls": ["https://nytimes.com/sitemap-index.xml"],
  "followSitemapIndex": true,
  "includePathSubstring": "/2026/",
  "excludePathPatterns": ["/video/", "/podcast/"],
  "sortByLastmod": "desc",
  "summaryOutput": true
}
```

---

## 📦 Output Examples

### Per-URL record

```json
{
  "url": "https://example.com/blog/how-to-use-mcp",
  "lastmod": "2026-12-15",
  "changefreq": "weekly",
  "priority": 0.8,
  "content_type": "blog",
  "topSection": "blog",
  "pathDepth": 2,
  "daysSinceModified": 4,
  "isRecentlyUpdated": true,
  "imageCount": 3,
  "newsTitle": "How to Use MCP: A Complete Guide",
  "sitemapSource": "https://example.com/sitemap_news.xml"
}
```

### Executive SUMMARY record

```json
{
  "type": "SUMMARY",
  "totalUrls": 14823,
  "byContentType": {
    "blog": 8934,
    "docs": 2156,
    "product": 1843,
    "category": 912,
    "pricing": 234,
    "legal": 144
  },
  "byTopSection": {
    "blog": 8934,
    "docs": 2156,
    "product": 1843,
    "other": 2890
  },
  "freshnessBreakdown": {
    "updatedLast7Days": 312,
    "updatedLast30Days": 1847,
    "staleOver90Days": 4231
  },
  "sitemapSourcesDiscovered": 7,
  "robotsDisallowedPaths": ["/admin/", "/cart/", "/checkout/"],
  "extractionTimeMs": 4820
}
```

---

## ⚡ 30-Second MCP Setup — Claude Desktop & Cursor

<details>
<summary><strong>Claude Desktop (claude_desktop_config.json)</strong></summary>

```json
{
  "mcpServers": {
    "sitemap-extractor-pro": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server"
      ],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

Restart Claude Desktop → ask: *"Extract all URLs from https://example.com with taxonomy and freshness tracking."*

</details>

<details>
<summary><strong>Cursor (.cursor/mcp.json)</strong></summary>

```json
{
  "mcpServers": {
    "sitemap-extractor-pro": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server"
      ],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

Open Cursor → ask the AI: *"Run the sitemap extractor on https://nytimes.com, filter for blog posts updated in the last 30 days."*

</details>

---

## 🎯 Who Is This For?

- **SEO teams** — Audit site architecture, find orphaned pages, track content freshness at scale
- **Content strategists** — Identify which sections are stale, prioritize updates, measure publish velocity
- **Developers** — Build sitemaps-aware crawlers, validate index chains, extract image-heavy pages
- **Data scientists** — Feed URL taxonomy into ML pipelines for content classification and search ranking
- **Agencies** — Deliver client-ready site audits without manual spreadsheet work

---

## 🏗️ Architecture at a Glance

```
startUrls
   │
   ├── robots.txt ──→ sitemap directives + Disallow extraction
   │
   ├── sitemap.xml ──→ (may be .gz) ──→ native decompression
   │       │
   │       └── sitemap index ──→ recursive follow ──→ individual sitemaps
   │
   └── URL records ──→ taxonomy tagging ──→ freshness scoring ──→ SUMMARY output
```

---

## 🔒 Privacy & Reliability

- No data stored beyond your actor run (Key-Value Store optional)
- Handles 100K+ URL sitemaps without timeout
- Graceful retry on transient HTTP failures
- Full request log available in Apify console for debugging

---

## 📋 Changelog

### v2.0 (December 2026)
- 🆕 Automatic robots.txt Sitemap discovery & Disallow extraction
- 🆕 Recursive sitemap index crawling (unlimited depth)
- 🆕 Native .xml.gz Gzip decompression (zero dependencies)
- 🆕 URL content-type taxonomy (blog/docs/product/category/pricing/legal)
- 🆕 topSection & pathDepth classification
- 🆕 Freshness tracking (daysSinceModified, isRecentlyUpdated, sortByLastmod)
- 🆕 imageCount & news:title extraction
- 🆕 includePathSubstring & excludePathPatterns filters
- 🆕 Executive SUMMARY with topSections breakdown

### v1.x
- Basic sitemap.xml parsing
- Simple URL list output

---

## ❓ FAQ

**Q: Can it handle compressed .xml.gz sitemaps?**
A: Yes — native Gzip decompression is built in. No external tools needed.

**Q: How does content-type taxonomy work?**
A: The actor uses topSection (first meaningful path segment) + pathDepth heuristics to classify URLs as blog, docs, product, category, pricing, or legal. It's fast, deterministic, and requires zero configuration.

**Q: Is there a free tier?**
A: You pay $0.005 per start + $0.003 per URL. For 1,000 URLs that's exactly $3.00. No monthly commitment.

**Q: Can I filter to only certain paths?**
A: Yes — use `includePathSubstring` to keep only URLs containing a path segment, and `excludePathPatterns` with regex to remove noise.

---

## 🚀 Get Started Now

**[→ Run on Apify](https://apify.com/gerard_yun/sitemap-rss-url-extractor-mcp)**

Stop wrestling with sitemaps. Start extracting intelligence.