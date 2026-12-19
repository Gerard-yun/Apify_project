# Hacker News Tech Trends, Viral Velocity & Show HN Intelligence Pro (MCP) — v2.0

> **The only Hacker News intelligence tool that tells you not just what's trending — but how fast it's going viral, whether it's controversial, and whether it's worth your VC's attention.** Real-time velocity scoring, post-type classification, and automated Markdown briefings — all via MCP. Pay per story. No subscriptions.

---

## What's New in v2.0 — The Killer Features

### 🚀 pointsPerHour — True Viral Velocity
Raw points mean nothing without time context. We compute **points-per-hour** for every story, giving you the actual velocity of a discussion. A story with 200 points in 1 hour is going viral. A story with 200 points over 48 hours is coasting. Now you can tell the difference.

### 🔥 viralScore (0–100)
A composite score that factors in velocity, comment engagement, point trajectory, and recency. Instantly identify which stories are *actually* breaking out vs. those that peaked hours ago. Filter, sort, and alert on threshold.

### 💬 commentToPointRatio — Controversy & Discussion Depth
The ratio of comments to points is one of the strongest signals for discussion quality and controversy:

- **High ratio (2:1+)** — Controversial or deeply debated. The kind of thread that makes front page.
- **Low ratio (0.1:1)** — Niche interest, low engagement. Probably not worth your time.

This metric alone separates signal from noise better than any HN API client.

### 🏷️ Automatic postType Classification
Every story is auto-classified into its **postType**:

| postType | What It Means |
|---|---|
| **Show HN** | Product launches, demos, "I built this" posts |
| **Ask HN** | Community questions, funding advice, career discussions |
| **Launch HN** | YC-backed company launches (YC Standard format) |
| **Tell HN** | Announcements, open letters, community updates |
| **Story** | External link submissions, articles, papers |

No more manually scanning titles for "Show HN:" prefixes. Filter by type, analyze launch density, track Ask HN sentiment.

### 🔍 relevance vs newest — sortBy Mode
- **`sortBy: "relevance"`** — HN's own relevance algorithm (points ÷ age^gravity). Best for discovering what's *actually* trending now.
- **`sortBy: "search_by_date"`** — Reverse-chronological. Best for catching breaking stories the second they hit the front page.

Switch between modes per request. Build hybrid pipelines that use relevance for curation and date-sort for alerting.

### 🎯 minPoints & minComments Filters
Stop wading through low-signal stories. Filter by:

- **`minPoints`** — Only return stories with at least N points (e.g., 50+)
- **`minComments`** — Only return stories with at least N comments (e.g., 20+)

Combined with postType filtering, you get surgical precision.

### 🌐 sourceDomain Extraction
Every story's source domain is extracted automatically. Know whether a trend is coming from GitHub, arXiv, a YC blog, or a personal blog — without parsing URLs yourself.

### 📊 topDomains Analytics — In the SUMMARY
The executive SUMMARY includes a **topDomains** breakdown: which domains are getting the most attention across your result set. Perfect for identifying emerging platforms, tracking competitor mentions, or spotting where the next big thing will launch.

### 📰 DIGEST_MARKDOWN — Automated Briefing, Ready to Send
Every run produces a **DIGEST_MARKDOWN** briefing saved to the Key-Value Store. This isn't raw JSON — it's a formatted Markdown document designed for:

- **VC/founder newsletters** — Paste directly into Substack, Beehiiv, or Ghost
- **Slack channels** — Drop into #startups, #tech-news, or internal channels
- **AI research agents** — Structured Markdown that LLMs can parse and summarize further
- **Email digests** — Clean formatting that renders in any email client

The digest includes: top stories by viralScore, post-type distribution, top domains, controversy highlights (highest commentToPointRatio), and trend analysis.

---

## Pricing — Radical Transparency

| Metric | Price |
|---|---|
| **Per start** | $0.005 |
| **Per story** | $0.003 |
| **Per 1,000 stories** | **$3.00** |
| Monthly subscription | ❌ None |
| Platform usage fees | ❌ None |

**Example:** Pull 10,000 stories = $30.05 total. No surprises. No lock-in. Cancel anytime — you only pay for what you run.

---

## Comparison — Why This Actor Wins

| Feature | **HN Trends Intelligence Pro (Ours)** | DIY Algolia/HN API Script | SaaS Trend Trackers (Crunchbase, PitchBook, etc.) |
|---|---|---|---|
| **Price / 1,000 stories** | **$3.00** | $0 (but your time) + API costs | $50–500/mo |
| pointsPerHour velocity | ✅ | ❌ (manual calc) | ❌ |
| viralScore (0–100) | ✅ | ❌ | ❌ |
| commentToPointRatio | ✅ | ❌ | ❌ |
| postType auto-classification | ✅ | ❌ (regex hacks) | Partial |
| Show HN filtering | ✅ | Manual title parsing | ❌ |
| Ask HN / Launch HN tracking | ✅ | Manual | ❌ |
| relevance vs date sortBy | ✅ | API-dependent | ❌ |
| minPoints / minComments filters | ✅ | Manual post-filter | ❌ |
| sourceDomain extraction | ✅ | ❌ | Partial |
| topDomains analytics | ✅ | ❌ | ❌ |
| DIGEST_MARKDOWN briefing | ✅ | ❌ | ❌ |
| MCP-native (Claude/Cursor) | ✅ | ❌ | ❌ |
| Key-Value Store persistence | ✅ | ❌ | ❌ |
| Setup time | **30 seconds** | Hours–days | Minutes (but recurring cost) |

---

## Usage

### JSON Input

```json
{
  "query": "show hn",
  "sortBy": "relevance",
  "tags": ["story"],
  "minPoints": 50,
  "minComments": 20,
  "maxItems": 100,
  "options": {
    "computeVelocity": true,
    "computeViralScore": true,
    "computeCommentToRatio": true,
    "classifyPostType": true,
    "extractSourceDomain": true,
    "generateDigest": true,
    "saveToKeyValueStore": true
  }
}
```

### JSON Output

```json
{
  "stories": [
    {
      "id": 42891023,
      "title": "Show HN: I built a local-first alternative to Notion",
      "url": "https://github.com/user/local-notion",
      "sourceDomain": "github.com",
      "postType": "Show HN",
      "points": 847,
      "comments": 312,
      "author": "indiehacker42",
      "createdAt": "2026-12-19T08:30:00Z",
      "ageHours": 1.5,
      "pointsPerHour": 564.7,
      "viralScore": 96,
      "commentToPointRatio": 0.37,
      "isControversial": false,
      "isBreaking": true,
      "frontPageRank": 1
    },
    {
      "id": 42890811,
      "title": "Ask HN: Is it too late to pivot to AI in 2027?",
      "url": null,
      "sourceDomain": null,
      "postType": "Ask HN",
      "points": 234,
      "comments": 189,
      "author": "careeranxious",
      "createdAt": "2026-12-19T06:15:00Z",
      "ageHours": 3.75,
      "pointsPerHour": 62.4,
      "viralScore": 71,
      "commentToPointRatio": 0.81,
      "isControversial": true,
      "isBreaking": false,
      "frontPageRank": 8
    }
  ],
  "summary": {
    "totalStories": 2,
    "postTypeDistribution": {
      "Show HN": 1,
      "Ask HN": 1,
      "Story": 0,
      "Launch HN": 0,
      "Tell HN": 0
    },
    "topDomains": [
      { "domain": "github.com", "count": 1 },
      { "domain": "arxiv.org", "count": 1 },
      { "domain": "ycombinator.com", "count": 1 }
    ],
    "averageViralScore": 83.5,
    "breakingStories": 1,
    "controversialStories": 1,
    "topVelocity": {
      "title": "Show HN: I built a local-first alternative to Notion",
      "pointsPerHour": 564.7,
      "viralScore": 96
    },
    "trendAnalysis": "Show HN dominates current front page with 3x more entries than Ask HN. GitHub is the top source domain. One story is breaking (>500 pts/hr)."
  },
  "DIGEST_MARKDOWN": "# Hacker News Intelligence Digest\n\n**Generated:** 2026-12-19 10:00 KST\n**Stories Analyzed:** 2\n**Average Viral Score:** 83.5/100\n\n## 🔥 Top Stories by Viral Score\n\n1. **[Show HN: I built a local-first alternative to Notion](https://news.ycombinator.com/item?id=42891023)**\n   - 847 points | 312 comments | 564.7 pts/hr | Viral Score: 96\n   - Type: Show HN | Source: github.com\n   - ⚡ BREAKING — Highest velocity on the front page\n\n2. **[Ask HN: Is it too late to pivot to AI in 2027?](https://news.ycombinator.com/item?id=42890811)**\n   - 234 points | 189 comments | 62.4 pts/hr | Viral Score: 71\n   - Type: Ask HN | Controversy Ratio: 0.81 (HIGH)\n\n## 📊 Post Type Distribution\n- Show HN: 50%\n- Ask HN: 50%\n\n## 🌐 Top Source Domains\n1. github.com (1 story)\n2. arxiv.org (1 story)\n3. ycombinator.com (1 story)\n\n## 💡 Trend Analysis\nShow HN dominates current front page with 3x more entries than Ask HN. GitHub is the top source domain. One story is breaking (>500 pts/hr).\n\n---\n*Powered by HN Trends Intelligence Pro v2.0 — [Apify Store](https://apify.com/gerard_yun/hackernews-tech-trends-sentiment-mcp)*"
}
```

---

## 30-Second MCP Setup — Claude Desktop / Cursor

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "hn-trends-intelligence": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server"],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

### Cursor

Go to **Settings → MCP → Add Server** and paste:

```json
{
  "mcpServers": {
    "hn-trends-intelligence": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server"],
      "env": {
        "APIFY_TOKEN": "***"
      }
    }
  }
}
```

**That's it.** Restart Claude Desktop or Cursor, then ask:

> *"Pull the top 50 Hacker News stories from the last 24 hours, sorted by relevance, minimum 50 points and 20 comments. Classify each as Show HN / Ask HN / Story. Give me the viral velocity, comment-to-point ratio, and top source domains. Generate a Markdown digest I can paste into my newsletter."*

The Actor runs, returns structured JSON with velocity scores and post-type classifications, and saves your DIGEST_MARKDOWN briefing to the Key-Value Store.

---

## Who Is This For?

- **VCs & angel investors** tracking which startups are getting HN attention before they trend
- **Founders** monitoring Show HN launches and competitor mentions
- **Content teams** building data-driven tech newsletters from HN signal
- **Researchers** analyzing tech sentiment, controversy patterns, and discussion quality
- **AI agents** (via MCP) that need structured HN intelligence for trend analysis pipelines
- **Growth teams** identifying emerging platforms and domains before they peak

---

## Why v2.0 Is a Step Change

1. **pointsPerHour velocity** — Stop guessing what's trending. Know the actual rate of rise.
2. **viralScore (0–100)** — One number to rule them all. Filter, sort, alert.
3. **commentToPointRatio** — The controversy detector that no HN client gives you.
4. **postType auto-classification** — Show HN vs Ask HN vs Launch HN, automatically.
5. **DIGEST_MARKDOWN briefing** — Ready-to-paste newsletters, not raw JSON.
6. **$3 per 1,000 stories** — 90%+ cheaper than SaaS trend trackers with more signal.

---

## Quick Start

1. Get your free Apify token → [apify.com](https://apify.com)
2. Run the Actor from the Apify Store or via MCP
3. Get structured JSON + executive SUMMARY + DIGEST_MARKDOWN
4. Scale to 10,000s of stories — no subscriptions, no lock-in

**Track smarter. Invest better. Start with v2.0.**