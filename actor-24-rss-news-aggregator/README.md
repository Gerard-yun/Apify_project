# Multi-Source RSS, Atom & News Feed Aggregator API (MCP)

Aggregate, auto-discover, deduplicate, and filter RSS 2.0 and Atom feeds in parallel across blogs, news outlets, Substack, YouTube, and Reddit. Supports include/exclude keyword matching, thumbnail extraction, SHA-256 `contentHash` deduplication, and automatic `DIGEST_MARKDOWN` briefings saved in the Key-Value Store.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Articles | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Article extracted** (`article-extracted`) | `$0.0005` | **`$0.50`** | Charged per deduplicated matching article returned |

- **No monthly subscription** and **no extra platform compute fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can aggregate **~10,000 articles**.

---

## Input Example

```json
{
  "feedUrls": ["https://hnrss.org/frontpage", "https://techcrunch.com/feed/"],
  "keywords": [],
  "excludeKeywords": [],
  "publishedWithinHours": 0,
  "generateMarkdownDigest": true,
  "maxArticles": 50
}
```

---

## Output Example (Verified Live Run)

```json
{
  "feedTitle": "TechCrunch",
  "feedUrl": "https://techcrunch.com/feed/",
  "sourceDomain": "techcrunch.com",
  "title": "Example Tech News Story",
  "link": "https://techcrunch.com/...",
  "publishedAt": "2026-12-19T00:00:00.000Z",
  "hoursAgo": 1.3,
  "wordCount": 26,
  "readingTimeMinutes": 1,
  "thumbnailUrl": null,
  "contentHash": "f3fa32a64153dc0a"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-rss-aggregator": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/rss-atom-news-feed-aggregator-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-24-rss-news-aggregator).
