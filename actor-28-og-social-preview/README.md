# Bulk OpenGraph, Twitter Card & Social Preview Auditor Pro (MCP) — v2.0

> **The most complete social preview audit tool on Apify Store.** Point it at any URL — get back every OpenGraph tag, every Twitter Card field, every LinkedIn/Slack unfurl field, plus actionable scores, missing-tag checklists, and **live og:image verification**. No subscriptions. No platform fees. Just pay per URL.

---

## What's New in v2.0 — The Killer Features

### 🏆 socialReadinessScore (0–100) & socialGrade (A+ to F)
A single number that tells you — and your CMO — exactly how well a URL performs when shared on Twitter, LinkedIn, Slack, Discord, iMessage, and beyond. Paired with a letter grade (A+, A, B, C, D, F) for instant triage.

### 📋 missingTags[] — Your Actionable Fix List
The Actor doesn't just tell you what you *have*. It tells you what you're *missing*: missing og:image, missing twitter:card, missing og:title, missing theme-color — returned as a flat, actionable array your dev team can wire straight into a linting pipeline.

### 🔍 LIVE og:image HTTP Reachability & File Size Verification
This is where every other tool stops — and we don't. We **actually fetch the og:image URL** and report:

- **`ogImageReachable`** (true/false) — Is the image actually served?
- **`ogImageStatus`** (HTTP status code) — Catch broken 404/403 preview images *before* your audience does.
- **`ogImageSizeKb`** — File size in kilobytes. Flag oversized images that slow down unfurls or get rejected by LinkedIn's image crawler.

No other social preview tool on the market does live image verification out of the box.

### 📊 Full Metadata Coverage — Every Field That Matters

| Category | Fields Extracted |
|---|---|
| **OpenGraph** | og:title, og:description, og:image, og:image:width, og:image:height, og:image:alt, og:image:type, og:url, og:site_name, og:locale, og:type |
| **Twitter/X Card** | twitter:card, twitter:site, twitter:creator, twitter:title, twitter:description, twitter:image, twitter:image:alt, twitter:label1, twitter:data1 |
| **LinkedIn / Slack / Discord** | All OG fields inherited; we flag unfurl-critical gaps (og:image dimensions, og:title length, description truncation risk) |
| **Apple / PWA** | apple-touch-icon (all sizes), apple-mobile-web-app-title, apple-mobile-web-app-status-bar-style |
| **Web App Manifest** | manifestUrl, manifest discovery from `<link rel="manifest">` |
| **Theme & Branding** | theme-color, msapplication-TileColor, browser theme |
| **RSS/Atom** | rssFeedUrl auto-discovery from `<link rel="alternate">` |
| **Canonical & SEO** | canonical URL, meta robots, meta description |

### 📈 Executive SUMMARY — One-Click Report
Every run produces a human-readable executive summary: readiness score, grade distribution across your batch, most-common missing tags, og:image 404 rate, and actionable recommendations. Perfect for client deliverables or internal dashboards.

---

## Pricing — Radical Transparency

| Metric | Price |
|---|---|
| **Per start** | $0.005 |
| **Per URL** | $0.004 |
| **Per 1,000 URLs** | **$4.00** |
| Monthly subscription | ❌ None |
| Platform usage fees | ❌ None |

**Example:** Audit 10,000 URLs = $40.04 total. No surprises. No lock-in. Cancel anytime — you only pay for what you run.

---

## Comparison — Why This Actor Wins

| Feature | **OG Social Preview Auditor Pro (Ours)** | OpenGraph.io | LinkPreview.io | Iframely |
|---|---|---|---|---|
| **Price / 1,000 URLs** | **$4.00** | ~$15–30/mo | ~$10–25/mo | ~$25–100/mo |
| Live og:image HTTP check | ✅ | ❌ | ❌ | ❌ |
| og:image file size (KB) | ✅ | ❌ | ❌ | ❌ |
| og:image status code (404 catch) | ✅ | ❌ | ❌ | ❌ |
| socialReadinessScore (0–100) | ✅ | ❌ | ❌ | ❌ |
| socialGrade (A+ to F) | ✅ | ❌ | ❌ | ❌ |
| missingTags[] checklist | ✅ | ❌ | ❌ | ❌ |
| Twitter Card fields | ✅ | ❌ | Partial | Partial |
| LinkedIn/Slack unfurl analysis | ✅ | ❌ | ❌ | Partial |
| apple-touch-icon discovery | ✅ | ❌ | ❌ | ❌ |
| manifestUrl extraction | ✅ | ❌ | ❌ | ❌ |
| RSS feed auto-discovery | ✅ | ❌ | ❌ | ❌ |
| Executive SUMMARY report | ✅ | ❌ | ❌ | ❌ |
| MCP-native (Claude/Cursor) | ✅ | ❌ | ❌ | ❌ |
| Batch audit (1,000s URLs) | ✅ | ❌ | ❌ | Rate-limited |

---

## Usage

### JSON Input

```json
{
  "urls": [
    "https://openclaw.ai",
    "https://stripe.com",
    "https://github.com",
    "https://techcrunch.com",
    "https://ycombinator.com"
  ],
  "options": {
    "checkOgImageReachability": true,
    "checkOgImageSize": true,
    "includeTwitterCard": true,
    "includeLinkedInAnalysis": true,
    "includeAppleIcons": true,
    "includeManifest": true,
    "generateSummary": true
  }
}
```

### JSON Output

```json
{
  "results": [
    {
      "url": "https://openclaw.ai",
      "socialReadinessScore": 92,
      "socialGrade": "A+",
      "openGraph": {
        "og:title": "OpenClaw — Personal AI Assistant",
        "og:description": "Run your own AI agent. Open source.",
        "og:image": "https://openclaw.ai/og-image.png",
        "og:image:width": "1200",
        "og:image:height": "630",
        "og:url": "https://openclaw.ai",
        "og:site_name": "OpenClaw",
        "og:type": "website",
        "og:locale": "en_US"
      },
      "twitterCard": {
        "twitter:card": "summary_large_image",
        "twitter:site": "@openclaw_ai",
        "twitter:title": "OpenClaw — Personal AI Assistant",
        "twitter:description": "Run your own AI agent. Open source.",
        "twitter:image": "https://openclaw.ai/og-image.png"
      },
      "ogImageVerification": {
        "ogImageReachable": true,
        "ogImageStatus": 200,
        "ogImageSizeKb": 142.3,
        "ogImageContentType": "image/png",
        "ogImageDimensions": { "width": 1200, "height": 630 }
      },
      "appleIcons": {
        "appleTouchIcon": "https://openclaw.ai/apple-touch-icon.png",
        "appleMobileWebAppTitle": "OpenClaw"
      },
      "manifest": {
        "manifestUrl": "https://openclaw.ai/manifest.json",
        "themeColor": "#6366f1"
      },
      "rss": {
        "rssFeedUrl": "https://openclaw.ai/blog/rss.xml"
      },
      "missingTags": [],
      "recommendations": []
    },
    {
      "url": "https://example-blog.com/post",
      "socialReadinessScore": 34,
      "socialGrade": "D",
      "openGraph": {
        "og:title": "My Blog Post",
        "og:description": null,
        "og:image": "https://example-blog.com/images/hero.jpg",
        "og:image:width": null,
        "og:image:height": null
      },
      "twitterCard": {
        "twitter:card": null,
        "twitter:site": null,
        "twitter:title": null,
        "twitter:description": null,
        "twitter:image": null
      },
      "ogImageVerification": {
        "ogImageReachable": false,
        "ogImageStatus": 404,
        "ogImageSizeKb": null,
        "ogImageContentType": null,
        "ogImageDimensions": null
      },
      "appleIcons": {
        "appleTouchIcon": null,
        "appleMobileWebAppTitle": null
      },
      "manifest": {
        "manifestUrl": null,
        "themeColor": null
      },
      "rss": {
        "rssFeedUrl": null
      },
      "missingTags": [
        "og:description",
        "og:image:width",
        "og:image:height",
        "twitter:card",
        "twitter:site",
        "twitter:title",
        "twitter:description",
        "twitter:image",
        "theme-color",
        "apple-touch-icon"
      ],
      "recommendations": [
        "CRITICAL: og:image returns 404 — your social preview image is broken. Fix immediately.",
        "Add twitter:card='summary_large_image' for optimal X/Twitter rendering.",
        "Add og:image:width and og:image:height to prevent layout shift.",
        "Add theme-color meta tag for mobile browser theming.",
        "Add apple-touch-icon for iOS home screen bookmarks."
      ]
    }
  ],
  "summary": {
    "totalUrlsAudited": 2,
    "averageReadinessScore": 63,
    "gradeDistribution": { "A+": 1, "D": 1 },
    "brokenOgImageCount": 1,
    "brokenOgImageRate": "50%",
    "mostCommonMissingTags": ["twitter:card", "og:image:width", "theme-color"],
    "recommendations": [
      "1 URL has a broken og:image (404). This is the #1 cause of poor social engagement.",
      "Average readiness score is 63/100. Target 80+ for optimal social performance.",
      "All audited URLs are missing theme-color — add for better mobile experience."
    ]
  }
}
```

---

## 30-Second MCP Setup — Claude Desktop / Cursor

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "og-social-preview-auditor": {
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
    "og-social-preview-auditor": {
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

> *"Audit the social preview readiness of these 5 URLs: https://openclaw.ai, https://stripe.com, https://github.com, https://vercel.com, https://notion.so"*

The Actor runs, returns full OG/Twitter/LinkedIn metadata with live og:image verification, and delivers your executive summary.

---

## Who Is This For?

- **SEO teams** auditing thousands of pages for social optimization gaps
- **Agencies** delivering social readiness reports to clients at scale
- **Developers** catching broken og:image 404s in CI/CD pipelines
- **Content platforms** validating user-submitted URL previews
- **Founders** checking their own product's social presence before launch
- **AI agents** (via MCP) that need structured social metadata for content analysis

---

## Why v2.0 Is a Step Change

1. **Live image verification** — No other tool catches 404 preview images at scale.
2. **Scoring & grading** — Stop guessing. Know your readiness score.
3. **Actionable missing-tags checklist** — Dev-ready arrays, not prose.
4. **Executive SUMMARY** — Client-ready reports generated automatically.
5. **$4 per 1,000 URLs** — 60–90% cheaper than SaaS alternatives with more features.

---

## Quick Start

1. Get your free Apify token → [apify.com](https://apify.com)
2. Run the Actor from the Apify Store or via MCP
3. Get structured JSON + executive summary
4. Scale to 1,000s of URLs — no subscriptions, no lock-in

**Audit smarter. Share better. Start with v2.0.**