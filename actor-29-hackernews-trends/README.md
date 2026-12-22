# Hacker News Top Stories, Show HN & Tech Trends API (MCP)

Query Hacker News via the official Algolia API with `pointsPerHour` viral velocity, 0–100 `viralScore`, `commentToPointRatio`, automatic `postType` classification (`Show HN`, `Ask HN`, `Launch HN`, `Tell HN`, `Story`), `relevance` vs breaking `date` sorting, and automatic `DIGEST_MARKDOWN` briefings saved in the Key-Value Store.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Stories | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Story extracted** (`story-extracted`) | `$0.0005` | **`$0.50`** | Charged per Hacker News story returned |

- **No monthly subscription** and **no extra platform compute fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can extract **~10,000 Hacker News stories**.

---

## Input Example

```json
{
  "query": "AI",
  "category": "story",
  "sortBy": "relevance",
  "minPoints": 50,
  "minComments": 0,
  "daysBack": 30,
  "generateMarkdownDigest": true,
  "maxResults": 50
}
```

---

## Output Example (Verified Live Run)

```json
{
  "objectID": "46281910",
  "postType": "Story",
  "title": "AI made self-hosting fun again",
  "url": "https://janlukas.blog/...",
  "sourceDomain": "janlukas.blog",
  "points": 312,
  "numComments": 147,
  "pointsPerHour": 2.23,
  "commentToPointRatio": 0.47,
  "viralScore": 80,
  "hnUrl": "https://news.ycombinator.com/item?id=46281910"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-hn-trends": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/hackernews-tech-trends-sentiment-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-29-hackernews-trends).
