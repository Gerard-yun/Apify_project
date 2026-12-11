# Website SEO, Schema.org & Technical Audit Crawler (MCP)

**Automated technical SEO site auditing at scale — get 0–100 SEO scores, meta checks, JSON-LD Schema.org detection, missing alt tags, and actionable issue lists for every page.**

Built with **Crawlee + Apify Proxy**, this Actor replaces manual Screaming Frog exports for **SEO agencies, growth marketers, web developers, and AI SEO agents (Claude, Cursor, n8n)**.

---

## Key Features
- **Instant 0–100 SEO Health Score**: Scores every crawled page and outputs an actionable `issues[]` diagnostic list.
- **Meta & Heading Diagnostics**: Audits `<title>` length (30–65 chars), meta description length (70–165 chars), `H1` count & text, `H2`/`H3` counts, `canonical`, `robots` (`noindex` detection), `viewport`, and `html lang`.
- **Schema.org & Social Cards**: Extracts all JSON-LD `@type` entities (`Organization`, `Product`, `FAQPage`, `Article`, etc.), OpenGraph (`og:title`/`og:image`), and Twitter Card tags.
- **Image & Link Checks**: Counts total images, `imagesMissingAlt`, internal links, and external links per page.
- **Multi-Page Crawling + Apify Proxy**: Audits up to 500 pages per run in parallel without IP blocks.
- **Native MCP Support**: Let AI agents audit client or competitor websites on demand and generate prioritized SEO fix tickets.

---

## Use Cases
- **SEO Agencies & Consultants**: Run automated prospect site audits to win new clients with instant JSON/CSV scorecards.
- **Competitor Technical SEO Spy**: Inspect rival sites' JSON-LD Schema.org structures, heading hierarchies, and internal linking.
- **Automated CI / Scheduled Monitoring**: Schedule weekly Apify runs to catch accidental `noindex` tags or missing canonicals.

### Example Input
```json
{
  "startUrls": ["https://apify.com"],
  "crawlSubpages": true,
  "maxPages": 25,
  "maxConcurrency": 10,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

### Example Output
```json
{
  "url": "https://apify.com/",
  "statusCode": 200,
  "seoScore": 94,
  "title": "Apify: Full-stack web scraping and data extraction platform",
  "titleLength": 57,
  "metaDescLength": 148,
  "h1Count": 1,
  "imagesMissingAlt": 0,
  "internalLinksCount": 64,
  "externalLinksCount": 12,
  "hasOpenGraph": true,
  "schemaTypes": ["Organization", "WebSite"],
  "issueCount": 1,
  "issues": ["Missing html lang attribute"]
}
```

---

## Pricing (Pay-Per-Event)

| Event | Price | Example (100-page site audit) |
| :--- | :--- | :--- |
| Actor Start | `$0.01` / run | `$0.01` |
| Page SEO Audited | `$0.01` / page (`$10.00 / 1,000`) | `$1.00` |
| **Total** | **Store discounts up to 30% OFF** | **`$1.01`** |

## FAQ
- **Does it export to CSV/Excel for client reports?** Yes — download the Apify Dataset directly as CSV, Excel, or JSON.
- **Can AI agents call this via MCP?** Yes — every Apify Store Actor is automatically available through `mcp.apify.com`.
