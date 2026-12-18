# LLM-Ready Web to Markdown, RAG Chunker & llms.txt Crawler (MCP) — v2.0

**Transform any website into clean, boilerplate-free Markdown with semantic RAG chunking and llms.txt export — all in one crawl.**

[![Apify Store](https://img.shields.io/badge/Apify_Store-v2.0-brightgreen)](https://apify.com/gerard_yun/web-to-markdown-rag-mcp)
[![Pricing](https://img.shields.io/badge/Pricing-0.005%2Fstart%20%2B%200.005%2Fpage-blue)](https://apify.com/gerard_yun/web-to-markdown-rag-mcp)

---

## 🚀 What's New in v2.0

| Feature | v1.x | **v2.0** |
|---------|------|----------|
| Output Quality | Basic Markdown | **Boilerplate-free ATX Markdown** with code blocks, tables |
| RAG Chunking | None | **Automatic heading-aware semantic chunks[]** with configurable token windows |
| llms.txt Export | None | **Automatic LLMS_TXT & LLMS_FULL_TXT** in Key-Value Store |
| Deduplication | None | **SHA-256 contentHash** for incremental RAG pipelines |
| Content Targeting | Full page only | **custom CSS contentSelector** + excludePathPatterns |
| Metrics | None | **codeBlocksCount, tablesCount, estimatedTokens** |

---

## 📋 What It Does

This Actor crawls websites and transforms them into **LLM-ready Markdown** optimized for:

- **Retrieval-Augmented Generation (RAG)** pipelines
- **Vector database ingestion** (Pinecone, Qdrant, Supabase pgvector, LangChain)
- **Documentation generation** and knowledge bases
- **AI training data preparation**
- **llms.txt standard compliance** for AI discoverability

Every page is automatically **chunked by semantic heading boundaries**, ready for immediate vector embedding.

---

## 💰 Pricing (v2.0)

| Component | Rate | Notes |
|-----------|------|-------|
| Start | $0.005 | Per Actor run |
| Per page | $0.005 | Only successful pages charged |
| **1,000 pages** | **~$5.00** | No monthly subscription |
| Platform fees | **$0** | No Apify platform usage fees |

**No subscriptions. No lock-in. Pay only for what you crawl.**

---

## 🆚 Comparison Table

| Feature | **This Actor v2.0** | Firecrawl | Jina Reader |
|---------|---------------------|-----------|-------------|
| **Pricing (1,000 pages)** | ~$5.00 | ~$89+/mo | Free tier → $9+/mo |
| **RAG Chunking** | ✅ Semantic, heading-aware | ❌ Manual | ❌ None |
| **contentHash dedup** | ✅ SHA-256 | ❌ None | ❌ None |
| **llms.txt export** | ✅ Auto-generated | ❌ None | ❌ None |
| **Token estimates** | ✅ Per page | ❌ None | ❌ None |
| **Code/Table metrics** | ✅ | ❌ | ❌ |
| **Custom CSS targeting** | ✅ contentSelector | ✅ | ❌ |
| **Output format** | ATX Markdown | HTML/Markdown | Markdown |
| **MCP integration** | ✅ Native | ✅ | ❌ |
| **Chunk config** | ✅ chunkSizeTokens, chunkOverlapTokens | ❌ | ❌ |

**Winner: This Actor v2.0** — purpose-built for RAG pipelines with zero post-processing.

---

## 📖 Input Example

```json
{
  "startUrls": ["https://docs.example.com"],
  "maxCrawlPages": 100,
  "contentSelector": "article, main, .content",
  "excludePathPatterns": ["/blog/*", "/tags/*", "/search*"],
  "chunkSizeTokens": 512,
  "chunkOverlapTokens": 64,
  "saveLLMSTxt": true,
  "saveFullLLMSTxt": true,
  "includeMetrics": true
}
```

### Input Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `startUrls` | array | *required* | URLs to crawl (supports root domains) |
| `maxCrawlPages` | number | 50 | Maximum pages to process |
| `contentSelector` | string | `"body"` | CSS selector for main content extraction |
| `excludePathPatterns` | array | `[]` | Glob patterns to exclude (e.g., `/admin/*`) |
| `chunkSizeTokens` | number | 512 | Target tokens per RAG chunk |
| `chunkOverlapTokens` | number | 64 | Token overlap between chunks |
| `saveLLMSTxt` | boolean | true | Generate llms.txt in Key-Value Store |
| `saveFullLLMSTxt` | boolean | false | Generate llms-full.txt |
| `includeMetrics` | boolean | true | Include codeBlocksCount, tablesCount, estimatedTokens |

---

## 📤 Output Example

### Single Page Result (Dataset Item)

```json
{
  "url": "https://docs.example.com/getting-started",
  "markdown": "# Getting Started\n\n## Installation\n\n```bash\nnpm install @example/sdk\n```\n\n## Quick Start\n\nImport the client and initialize...",
  "chunks": [
    {
      "chunkIndex": 0,
      "text": "# Getting Started\n\n## Installation\n\n```bash\nnpm install @example/sdk\n```",
      "estimatedTokens": 48,
      "heading": "Getting Started",
      "contentHash": "a3f2b8c9d1e4..."
    },
    {
      "chunkIndex": 1,
      "text": "## Quick Start\n\nImport the client and initialize...",
      "estimatedTokens": 512,
      "heading": "Quick Start",
      "contentHash": "f7e1d4a2b9c3..."
    }
  ],
  "contentHash": "a3f2b8c9d1e4...",
  "codeBlocksCount": 3,
  "tablesCount": 1,
  "estimatedTokens": 1024,
  "statusCode": 200,
  "scrapedAt": "2025-12-19T00:00:00.000Z"
}
```

### Key-Value Store Outputs

| Record Key | Description |
|------------|-------------|
| `LLMS_TXT` | Clean llms.txt with page list and descriptions |
| `LLMS_FULL_TXT` | Full-content llms-full.txt (if enabled) |

### llms.txt Example Output

```
# docs.example.com

> Official documentation for Example SDK

## Pages

- [Getting Started](https://docs.example.com/getting-started)
- [API Reference](https://docs.example.com/api)
- [Authentication](https://docs.example.com/auth)
```

---

## 🔧 30-Second MCP Setup (Claude Desktop / Cursor)

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "web-to-markdown-rag": {
      "command": "npx",
      "args": ["-y", "@apify/client", "call", "gerard_yun/web-to-markdown-rag-mcp"],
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
    "web-to-markdown-rag": {
      "command": "npx",
      "args": ["-y", "@apify/client", "call", "gerard_yun/web-to-markdown-rag-mcp"],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

**That's it.** Your AI assistant can now crawl any website and return RAG-ready chunks.

---

## 🎯 Use Cases

### For RAG Pipelines
```python
# LangChain + Pinecone ingestion
from langchain.vectorstores import Pinecone
from langchain.embeddings import OpenAIEmbeddings

chunks = apify_result["chunks"]  # Pre-chunked, ready to embed
texts = [c["text"] for c in chunks]
embeddings = OpenAIEmbeddings()
vectorstore = Pinecone.from_texts(texts, embeddings, index_name="docs")
```

### For Documentation Sites
- Generate `llms.txt` for AI discoverability
- Create semantic chunks for RAG-powered docs search
- Build knowledge bases from existing content

### For Content Migration
- Extract clean Markdown from legacy CMS
- Deduplicate content across domains using `contentHash`
- Estimate token costs before LLM processing

---

## 🔑 Key Features Deep Dive

### 1. Boilerplate-Free ATX Markdown
Headers use `#` syntax, not HTML. No navigation, footers, or ads — only content.

### 2. Heading-Aware Semantic Chunking
Chunks break at `##` boundaries. Each chunk includes:
- `chunkIndex` — position in document
- `text` — chunk content
- `estimatedTokens` — token count
- `heading` — parent section
- `contentHash` — SHA-256 for dedup

### 3. SHA-256 contentHash
Incremental crawling? Skip unchanged pages:
```javascript
if (newPage.contentHash === previousPage.contentHash) {
  // Skip re-embedding, save costs
}
```

### 4. llms.txt Standard
Automatically generates the emerging [llms.txt](https://llmstxt.org/) standard for AI-readable site indexes.

### 5. Token Economics
`estimatedTokens` per page lets you budget LLM costs before processing.

---

## 📊 Metrics Reference

| Metric | Description |
|--------|-------------|
| `estimatedTokens` | Approximate LLM tokens for this page |
| `codeBlocksCount` | Number of fenced code blocks |
| `tablesCount` | Number of Markdown tables |
| `contentHash` | SHA-256 of markdown content |
| `chunks[].estimatedTokens` | Tokens per RAG chunk |

---

## 🚀 Quick Start

1. **Install via Apify:** [gerard_yun/web-to-markdown-rag-mcp](https://apify.com/gerard_yun/web-to-markdown-rag-mcp)
2. **Get your API token:** [console.apify.com](https://console.apify.com) → Settings → API
3. **Run via MCP or API:**
   ```bash
   curl -X POST "https://api.apify.com/v2/acts/gerard_yun~web-to-markdown-rag-mcp/runs" \
     -H "Authorization: Bearer ***" \
     -H "Content-Type: application/json" \
     -d '{"startUrls": ["https://docs.example.com"], "maxCrawlPages": 50}'
   ```

---

## 📚 Related Actors

- **Website SEO Auditor Pro** — Technical SEO + Core Web Vitals + Schema.org
- **Web Scraper Pro** — General-purpose website scraping

---

## 📄 License & Support

MIT License. Built by [gerard_yun](https://apify.com/gerard_yun).

**Issues?** Open a ticket on the [Apify Actor page](https://apify.com/gerard_yun/web-to-markdown-rag-mcp).

---

*v2.0 — Released December 2025*