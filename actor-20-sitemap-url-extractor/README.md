# Sitemap, Robots.txt & Full Website URL Extractor (MCP)

**Recursively discover and extract every URL, `lastmod` date, and priority from any website's `robots.txt` and nested `sitemap.xml` indexes — built for SEO agencies, RAG pipelines, and AI agents (MCP).**

## Key Features
- **Automatic Discovery**: Parses `robots.txt` for all declared sitemaps and falls back to `/sitemap.xml` & `/sitemap_index.xml`.
- **Recursive Sitemap Index Parsing**: Automatically traverses nested child sitemaps cleanly.
- **Smart Filtering**: Filter by URL path substring (`includePathSubstring`, e.g., `/blog/` or `/docs/`) and `modifiedSince` (`YYYY-MM-DD`) to find newly published pages.
- **Pay-Per-Event**: `$0.005` start + **`$0.003` per URL (`$3.00 / 1,000 URLs`)** with Store discounts up to 30% OFF.

## Example Input
```json
{
  "domains": ["apify.com"],
  "includePathSubstring": "/blog/",
  "maxUrls": 100
}
```
