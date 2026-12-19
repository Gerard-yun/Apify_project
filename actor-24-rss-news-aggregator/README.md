# Multi-Source RSS, Atom & AI News Digest Aggregator Pro (MCP) — v2.0

> **Aggregate every feed, deduplicate every article, and generate publication-ready briefings — automatically.** No monthly subscription. No platform usage fees. Pay only for what you use.

**Actor:** [`gerard_yun/rss-atom-news-feed-aggregator-mcp`](https://apify.com/gerard_yun/rss-atom-news-feed-aggregator-mcp)

---

## 🚀 What Makes v2.0 Unbeatable?

Most RSS aggregators give you a raw XML dump. v2.0 delivers **publication-ready intelligence** — with parallel fetching, negative keyword filtering, content deduplication, reading-time analytics, and automated markdown briefings — so your team ships content faster without writing a single line of code.

| Killer Feature | Why It Matters |
|---|---|
| **Parallel high-speed multi-feed fetching** | Pull 50+ feeds simultaneously — not sequentially. Minutes become seconds |
| **Automatic RSS/Atom feed discovery** | Paste a homepage URL → the actor finds every feed (RSS, Atom, JSON Feed) automatically |
| **includeKeywords + excludeKeywords negative filtering** | Surgical precision — keep what matters, drop the noise, see exactly what matched via `matchedKeywords[]` |
| **thumbnailUrl extraction** | media:thumbnail, enclosure, img — every available image source captured |
| **hoursAgo & readingTimeMinutes & wordCount** | Instant prioritization — surface fresh content, estimate reader time |
| **SHA-256 contentHash** | Perfect deduplication for n8n, Zapier, RAG pipelines — never process the same article twice |
| **Automated DIGEST_MARKDOWN briefing** | Saved to Key-Value Store — ready for Slack, Discord, newsletters, or LLM consumption |

---

## 📊 How It Compares

| Capability | This Actor (v2.0) | Feedly Pro | Zapier RSS (-/mo) | Custom Python Script |
|---|:---:|:---:|:---:|:---:|
| Cost per 1,000 articles | **$3.00** | ~$0 (but you configure & maintain) | ~$0 (but you configure & maintain) | ~$0 (but you build & maintain) |
| Monthly subscription | **$0** | $7.99–$19.99/mo | $19.99–$99/mo | $0 |
| Platform usage fees | **$0** | N/A | N/A | $0 |
| Parallel multi-feed fetching | ✅ | ✅ (limited) | ⚠️ (sequential) | ⚠️ (depends on code) |
| Auto feed discovery from homepage | ✅ | ❌ | ❌ | ⚠️ (depends on code) |
| Negative keyword filtering | ✅ | ✅ (basic) | ⚠️ (paid tier) | ⚠️ (depends on code) |
| SHA-256 content deduplication | ✅ | ❌ | ❌ | ⚠️ (depends on code) |
| Reading time & word count | ✅ | ❌ | ❌ | ⚠️ (depends on code) |
| Thumbnail extraction | ✅ | ❌ | ❌ | ⚠️ (depends on code) |
| Automated markdown digest | ✅ | ❌ | ❌ | ⚠️ (depends on code) |
| Maintenance burden | **None** | Medium | Medium | High (code, dependencies) |
| Time to first digest | **Seconds** | Minutes | Minutes | Minutes to hours |

**Bottom line:** This Actor gives you Feedly Pro-level aggregation plus deduplication, reading-time analytics, and automated markdown briefings at **$0.005 per start + $0.003 per article** — with zero monthly commitment.

---

## 💰 Transparent Pricing

| Item | Price |
|---|---|
| **Per start** | $0.005 |
| **Per article extracted** | $0.003 |
| **Monthly subscription** | **$0** |
| **Platform usage fees** | **$0** |
| **Cost for 1,000 articles** | **$3.00** |

No surprises. No lock-in. Cancel anytime.

---

## 🔧 Input Examples

### Basic — fetch multiple feeds

```json
{
  "feedUrls": [
    "https://techcrunch.com/feed/",
    "https://news.ycombinator.com/rss",
    "https://www.reddit.com/r/LocalLLaMA/.rss"
  ]
}
```

### Advanced — keyword filtering + thumbnail extraction + digest

```json
{
  "feedUrls": [
    "https://techcrunch.com/feed/",
    "https://arxiv.org/rss/cs.AI",
    "https://huggingface.co/blog/feed.xml"
  ],
  "includeKeywords": ["AI", "LLM", "MCP", "agent"],
  "excludeKeywords": ["sponsored", "promo", "advertisement"],
  "maxArticlesPerFeed": 50,
  "extractThumbnails": true,
  "computeReadingTime": true,
  "computeContentHash": true,
  "generateDigest": true
}
```

### Auto-discover feeds from homepage

```json
{
  "homepageUrls": [
    "https://www.theverge.com",
    "https://arstechnica.com"
  ],
  "includeKeywords": ["AI", "technology"],
  "excludeKeywords": ["review", "giveaway"],
  "maxArticlesPerFeed": 30,
  "generateDigest": true
}
```

---

## 📦 Output Examples

### Per-article record

```json
{
  "title": "OpenAI Releases New MCP Protocol for Agent Interoperability",
  "link": "https://techcrunch.com/2026/12/19/openai-mcp/",
  "feedTitle": "TechCrunch",
  "feedUrl": "https://techcrunch.com/feed/",
  "publishedAt": "2026-12-19T08:30:00Z",
  "hoursAgo": 2,
  "author": "Kyle Wiggers",
  "contentSnippet": "OpenAI today announced a new Model Context Protocol extension...",
  "contentHash": "a3f2b8c9d4e5f678901234567890abcdef1234567890abcdef1234567890ab",
  "readingTimeMinutes": 4,
  "wordCount": 892,
  "thumbnailUrl": "https://techcrunch.com/wp-content/uploads/2026/12/openai-mcp.jpg",
  "matchedKeywords": ["AI", "MCP", "agent"],
  "categories": ["AI", "Technology", "Open Source"],
  "isDuplicate": false
}
```

### DIGEST_MARKDOWN record (saved to Key-Value Store)

```json
{
  "type": "DIGEST_MARKDOWN",
  "title": "AI News Digest — 2026-12-19",
  "totalArticles": 147,
  "uniqueArticles": 132,
  "duplicatesRemoved": 15,
  "topKeywords": {
    "AI": 89,
    "LLM": 67,
    "MCP": 43,
    "agent": 38
  },
  "markdown": "# AI News Digest — December 19, 2026\n\n## 📰 Top Stories\n\n### OpenAI Releases New MCP Protocol for Agent Interoperability\n*TechCrunch* — 2 hours ago — 4 min read\n\nOpenAI today announced a new Model Context Protocol extension...\n\n[Read more](https://techcrunch.com/2026/12/19/openai-mcp/)\n\n---\n\n### Anthropic Publishes New Agent Framework...\n..."
}
```

---

## ⚡ 30-Second MCP Setup — Claude Desktop & Cursor

<details>
<summary><strong>Claude Desktop (claude_desktop_config.json)</strong></summary>

```json
{
  "mcpServers": {
    "rss-aggregator-pro": {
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

Restart Claude Desktop → ask: *"Aggregate the latest AI news from TechCrunch, The Verge, and Ars Technica, filter for MCP mentions, and generate a markdown digest."*

</details>

<details>
<summary><strong>Cursor (.cursor/mcp.json)</strong></summary>

```json
{
  "mcpServers": {
    "rss-aggregator-pro": {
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

Open Cursor → ask the AI: *"Fetch all AI-related articles from the last 24 hours across 10 major tech feeds, deduplicate them, and build a Slack-ready digest."*

</details>

---

## 🎯 Who Is This For?

- **Content curators** — Build daily/weekly newsletters from 50+ sources in seconds
- **DevRel & product teams** — Track competitor announcements, industry trends, and community chatter
- **AI researchers** — Monitor arXiv, Hugging Face, and AI lab blogs for breakthrough papers and releases
- **Marketing agencies** — Deliver client-ready news digests without manual RSS reading
- **Automation engineers** — Feed deduplicated content into n8n, Zapier, or RAG pipelines via contentHash
- **Founders & executives** — Stay informed on market movements without scrolling 20 tabs every morning

---

## 🏗️ Architecture at a Glance

```
feedUrls / homepageUrls
        │
        ├── Auto feed discovery (RSS, Atom, JSON Feed)
        │
        └── Parallel fetch ──→ article records
                │
                ├── includeKeywords / excludeKeywords filtering
                ├── matchedKeywords[] tagging
                ├── thumbnailUrl extraction (media:thumbnail, enclosure, img)
                ├── hoursAgo / readingTimeMinutes / wordCount
                └── SHA-256 contentHash deduplication
                        │
                        └── DIGEST_MARKDOWN briefing ──→ Key-Value Store
                                │
                                └── Slack / Discord / Newsletter / LLM ready
```

---

## 🔒 Privacy & Reliability

- No data stored beyond your actor run (Key-Value Store optional)
- Handles 100+ feeds in parallel without timeout
- Graceful retry on transient HTTP failures and feed outages
- Full request log available in Apify console for debugging
- SHA-256 contentHash ensures idempotent processing across pipelines

---

## 📋 Changelog

### v2.0 (December 2026)
- 🆕 Parallel high-speed multi-feed fetching
- 🆕 Automatic RSS/Atom feed discovery from homepage URLs
- 🆕 includeKeywords + excludeKeywords negative filtering with matchedKeywords[]
- 🆕 thumbnailUrl extraction (media:thumbnail, enclosure, img)
- 🆕 hoursAgo, readingTimeMinutes, wordCount metadata
- 🆕 SHA-256 contentHash for n8n/Zapier/RAG deduplication
- 🆕 Automated DIGEST_MARKDOWN briefing saved to Key-Value Store

### v1.x
- Basic RSS feed fetching
- Simple article list output

---

## ❓ FAQ

**Q: Can it auto-discover feeds from a homepage URL?**
A: Yes — pass `homepageUrls` instead of `feedUrls` and the actor scans for RSS, Atom, and JSON Feed links automatically.

**Q: How does SHA-256 contentHash help with deduplication?**
A: Each article gets a unique hash based on its content. When feeding into n8n, Zapier, or RAG pipelines, you can compare hashes to ensure you never process the same article twice — even if it appears across multiple feeds.

**Q: What is DIGEST_MARKDOWN?**
A: It's a pre-formatted markdown briefing saved to the Key-Value Store, ready to paste into Slack, Discord, email newsletters, or feed directly into an LLM for further summarization.

**Q: Is there a free tier?**
A: You pay $0.005 per start + $0.003 per article. For 1,000 articles that's exactly $3.00. No monthly commitment.

**Q: Can I filter out sponsored or promotional content?**
A: Yes — use `excludeKeywords` with terms like "sponsored", "promo", "advertisement", or any regex pattern. The actor will skip matching articles and log what was excluded.

---

## 🚀 Get Started Now

**[→ Run on Apify](https://apify.com/gerard_yun/rss-atom-news-feed-aggregator-mcp)**

Stop reading feeds manually. Start shipping intelligence.