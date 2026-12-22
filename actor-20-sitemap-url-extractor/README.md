# Sitemap, Robots.txt & Full Website URL Extractor (MCP)

Discover and recursively parse `robots.txt`, XML sitemap indexes, standard `sitemap.xml`, and **gzipped `.xml.gz` sitemaps** for any domain. Automatically classifies every URL by `contentType` (`blog`, `docs`, `product`, `category`, `pricing`, `legal`, `homepage`), `topSection`, `pathDepth`, and freshness (`daysSinceModified`, `isRecentlyUpdated`).

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 URLs | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **URL extracted** (`url-extracted`) | `$0.0005` | **`$0.50`** | Charged per unique matching URL returned |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can extract **~10,000 sitemap URLs**.

---

## Key Features

- **Automatic Discovery**: Checks `robots.txt` for `Sitemap:` directives (and records `Disallow:` rules in `SUMMARY`), falling back to `/sitemap.xml`, `/sitemap_index.xml`, and `/sitemap.xml.gz`.
- **Native `.xml.gz` Gzip Decompression**: Automatically inflates compressed sitemaps served by enterprise sites.
- **URL Taxonomy & Freshness**: Adds `contentType`, `topSection`, `pathDepth`, `daysSinceModified`, `isRecentlyUpdated` (≤30 days), `imageCount`, and `newsTitle`.
- **Flexible Filters**: Filter by `includePathSubstring`, `excludePathPatterns`, and `modifiedSince` (`YYYY-MM-DD`), with `sortByLastmod` newest-first sorting.

---

## Input Example

```json
{
  "domains": ["apify.com"],
  "includePathSubstring": "",
  "excludePathPatterns": [],
  "modifiedSince": "",
  "sortByLastmod": true,
  "maxUrls": 100,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

---

## Output Example (Verified Live Run)

```json
{
  "domain": "apify.com",
  "url": "https://apify.com/actors",
  "lastmod": null,
  "daysSinceModified": null,
  "isRecentlyUpdated": false,
  "pathDepth": 1,
  "topSection": "/actors",
  "contentType": "page",
  "imageCount": 0,
  "sourceSitemap": "https://apify.com/sitemap/pages.xml"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-sitemap-extractor": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/sitemap-rss-url-extractor-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-20-sitemap-url-extractor).
