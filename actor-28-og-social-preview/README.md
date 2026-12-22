# Bulk OpenGraph, Twitter Card & Social Preview Extractor (MCP)

Extract and audit OpenGraph, Twitter/X Cards, LinkedIn/Slack link previews, favicons, Apple Touch Icons, PWA manifests, and RSS feeds in parallel — plus **live `og:image` HTTP reachability & file size checks** to catch broken 404 social preview cards before sharing.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 URLs | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Preview audited** (`preview-extracted`) | `$0.0008` | **`$0.80`** | Charged per URL audited |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can audit **~6,200 URLs**.

---

## Input Example

```json
{
  "urls": ["https://stripe.com", "https://github.com", "https://apify.com"],
  "verifyOgImage": true,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

---

## Output Example (Verified Live Run)

```json
{
  "url": "https://github.com/",
  "domain": "github.com",
  "socialReadinessScore": 95,
  "socialGrade": "A+",
  "missingTags": ["apple-touch-icon"],
  "ogTitle": "GitHub · Change is constant. GitHub keeps you ahead.",
  "ogImage": "https://images.ctfassets.net/...",
  "ogImageReachable": true,
  "ogImageStatus": 200,
  "ogImageContentType": "image/jpeg",
  "ogImageSizeKb": 123.6,
  "twitterCard": "summary_large_image"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-og-preview": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/og-social-preview-card-extractor-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-28-og-social-preview).
