# LLM-Ready Web to Clean Markdown & RAG Crawler (MCP)

**Turn any website, documentation hub, or blog into clean, noise-free Markdown for LLMs, RAG pipelines, and AI agents — at a fraction of Firecrawl's cost.**

Built on **Crawlee + Turndown + Apify Proxy**, this Actor strips navigation bars, footers, scripts, and cookie banners, returning crisp ATX Markdown, heading outlines, metadata, and token estimates per page.

---

## Key Features
- **Clean LLM-Ready Markdown**: Automatically extracts `<main>` / `<article>` content and strips boilerplate (`nav`, `footer`, `script`, `style`, `iframe`, cookie banners).
- **Multi-Page Domain Crawling**: Crawl up to 500 subpages on the same domain with optional `includePathPrefix` scoping (e.g., `/docs/` or `/blog/`).
- **Token & Heading Intelligence**: Returns `wordCount`, `estimatedTokens`, `headings` (`h1`–`h3`), `canonicalUrl`, and `lang` per page — ready for vector DB chunking.
- **Apify Proxy Built-In**: Rotates proxies automatically to handle rate limits and anti-bot checks.
- **Native MCP Support**: Connect directly to **Claude Desktop, Cursor, n8n, LangChain, or LlamaIndex** via Apify MCP Server.
- **Pay-Per-Event Pricing**: `$0.005` start + **`$0.005` per page (`$5.00 / 1,000 pages`)**. No monthly subscription required.

---

## Use Cases
- **RAG Knowledge Bases**: Index entire product documentation sites (`/docs/`) into Pinecone, Qdrant, or Supabase pgvector.
- **AI Research Agents (MCP)**: Give Claude or Cursor live clean-Markdown web reading on any URL.
- **Competitive Content Analysis**: Extract clean article text and heading structures across competitor blogs.

### Example Input
```json
{
  "startUrls": ["https://docs.apify.com/platform/actors"],
  "crawlSubpages": true,
  "includePathPrefix": "/platform/",
  "maxPages": 20,
  "maxConcurrency": 10,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

### Example Output
```json
{
  "url": "https://docs.apify.com/platform/actors",
  "title": "Actors | Apify Documentation",
  "description": "Learn how Apify Actors work...",
  "statusCode": 200,
  "wordCount": 842,
  "estimatedTokens": 1120,
  "headingsCount": 7,
  "headings": [{ "level": "h1", "text": "Actors" }],
  "markdown": "# Actors\n\nActors are serverless cloud programs..."
}
```

---

## Pricing (Pay-Per-Event)

| Event | Price | Example (1,000 pages) |
| :--- | :--- | :--- |
| Actor Start | `$0.005` / run | `$0.005` |
| Page Converted to Markdown | `$0.005` / page (`$5.00 / 1,000`) | `$5.00` |
| **Total** | **Store discounts up to 30% OFF** | **`$5.005`** |

## FAQ
- **How is this different from Firecrawl or Jina?** You pay strictly per converted page (`$0.005`) with zero monthly subscription lock-in, full Apify Dataset JSON/CSV export, and native MCP support.
- **Can I restrict crawling to only `/docs/`?** Yes — set `includePathPrefix: "/docs/"`.
