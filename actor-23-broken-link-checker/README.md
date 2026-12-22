# Website Broken Link (404) & Redirect Chain Checker (MCP)

Scan single or multi-page websites (up to 100 internal pages) for broken `404`/`5xx` links, trace **hop-by-hop redirect chains** (`301`/`302`/`307`/`308` up to 6 hops), detect redirect loops, flag `HTTPS → HTTP` mixed-content links, and compute a 0–100 `linkHealthScore` in `SUMMARY`.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Links | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Link checked** (`link-checked`) | `$0.0008` | **`$0.80`** | Charged per unique link verified |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can check **~6,200 links**.

---

## Input Example

```json
{
  "startUrls": ["https://apify.com"],
  "maxPagesToScan": 1,
  "linkFilter": "all",
  "brokenOnly": false,
  "maxLinksToCheck": 30,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

---

## Output Example (Verified Live Run)

```json
{
  "sourcePage": "https://apify.com/",
  "targetUrl": "https://apify.com/pricing",
  "anchorText": "Pricing",
  "linkType": "internal",
  "severity": "OK",
  "statusCode": 200,
  "isBroken": false,
  "isRedirected": false,
  "redirectHops": 0,
  "hasRedirectLoop": false,
  "finalUrl": "https://apify.com/pricing",
  "redirectChain": [],
  "isNofollow": false,
  "hasMixedContentHttp": false,
  "responseTimeMs": 312
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-broken-links": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/website-broken-link-redirect-checker-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-23-broken-link-checker).
