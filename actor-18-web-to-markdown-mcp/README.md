# LLM-Ready Web to Clean Markdown & RAG Crawler (MCP)

Convert any website, blog, or technical documentation hub into clean, boilerplate-free ATX Markdown, heading-aware semantic RAG chunks (`chunks[]`) with configurable token overlap, SHA-256 `contentHash` deduplication, and `LLMS_TXT` / `LLMS_FULL_TXT` files stored in the Key-Value Store.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Pages | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Page converted** (`page-converted`) | `$0.001` | **`$1.00`** | Charged per webpage converted |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can convert **~5,000 pages** to Markdown & RAG chunks.

---

## Key Features

- **Clean ATX Markdown**: Strips `<nav>`, `<footer>`, `<header>`, `<aside>`, scripts, styles, and cookie banners before converting `<main>`/`<article>` (or your custom `contentSelector`) to Markdown.
- **Heading-Aware RAG Chunking (`chunks[]`)**: Splits each page into vector-ready chunks with `chunkIndex`, `headingContext`, `estimatedTokens`, `url`, and `text` using your `chunkSizeTokens` and `chunkOverlapTokens` settings.
- **`llms.txt` & `llms-full.txt` Export**: Automatically saves `LLMS_TXT` (index with URLs and token counts) and `LLMS_FULL_TXT` in the Actor's Key-Value Store.
- **Incremental RAG Deduplication**: Computes a 16-char SHA-256 `contentHash` per page so your ingestion pipeline only re-embeds changed pages.
- **Path Controls**: Crawl same-domain subpages with `includePathPrefix` and `excludePathPatterns`.

---

## Input Example

All field names match the **Input** tab directly:

```json
{
  "startUrls": ["https://docs.apify.com/platform/actors"],
  "crawlSubpages": true,
  "includePathPrefix": "",
  "excludePathPatterns": ["/login", "/signup", "/cart", "/checkout"],
  "contentSelector": "",
  "enableRagChunking": true,
  "chunkSizeTokens": 500,
  "chunkOverlapTokens": 50,
  "generateLlmsTxt": true,
  "maxPages": 10,
  "maxConcurrency": 10,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

---

## Output Example (Verified Live Run)

```json
{
  "url": "https://docs.apify.com/get-started",
  "title": "Get started | Apify Documentation",
  "statusCode": 200,
  "contentHash": "d9982e16ad8952a4",
  "wordCount": 612,
  "estimatedTokens": 814,
  "headingsCount": 6,
  "codeBlocksCount": 2,
  "tablesCount": 0,
  "chunksCount": 3,
  "chunks": [
    {
      "chunkIndex": 0,
      "url": "https://docs.apify.com/get-started",
      "headingContext": "How Apify works",
      "estimatedTokens": 248,
      "text": "..."
    }
  ],
  "markdown": "# Get started\n\n..."
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-markdown-rag": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/web-to-markdown-rag-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-18-web-to-markdown-mcp).
