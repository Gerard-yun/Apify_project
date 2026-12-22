# Domain DNS, SSL Certificate & Security Headers Auditor (MCP)

Audit any list of domains for TLS/SSL certificate health and expiry D-days, HTTP-to-HTTPS redirect enforcement, HTTP security headers (HSTS + preload/includeSubDomains, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP, `X-Powered-By` leaks), DNS CAA/IPv6/SPF/DMARC/DKIM selectors, and `A+` to `F` security grades with concrete `remediationSteps[]`.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Domains | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Domain audited** (`domain-audited`) | `$0.0015` | **`$1.50`** | Charged per domain audited |

- **No monthly subscription** and **no extra platform compute fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can audit **~3,300 domains**.

---

## Input Example

```json
{
  "domains": ["stripe.com", "apify.com", "github.com"],
  "checkDkimSelectors": true
}
```

---

## Output Example (Verified Live Run)

```json
{
  "domain": "stripe.com",
  "securityScore": 97,
  "securityGrade": "A+",
  "sslValid": true,
  "sslDaysRemaining": 183,
  "sslExpiryStatus": "HEALTHY",
  "tlsProtocol": "TLSv1.3",
  "redirectsHttpToHttps": true,
  "dnsProvider": "AWS Route 53",
  "emailProvider": "Google Workspace",
  "hasCaa": true,
  "hasSpf": true,
  "hasDmarc": true,
  "dmarcPolicy": "reject",
  "dkimSelectorsFound": ["google"],
  "hasHsts": true,
  "hasCsp": true,
  "criticalFindings": [],
  "remediationSteps": []
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-domain-security": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/domain-ssl-dns-security-intel-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-25-ssl-domain-dns-intel).
