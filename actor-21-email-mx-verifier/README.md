# Bulk B2B Email & Domain MX/SPF/DMARC Verifier (MCP)

Clean cold-email and CRM lists at high speed with live DNS MX/SPF/DMARC policy verification, enterprise mail gateway detection (Google Workspace, Microsoft 365, Proofpoint, Mimecast, Barracuda, Cisco IronPort), 75+ disposable domain blocking, common domain typo detection (`didYouMean`), and clear `SAFE_TO_SEND` / `CAUTION` / `DO_NOT_SEND` recommendations.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Emails | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Email verified** (`email-verified`) | `$0.0012` | **`$1.20`** | Charged per unique email address verified |

- **No monthly subscription** and **no extra platform compute fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can verify **~4,100 email addresses**.

---

## What It Checks

- **Actionable Recommendation**: `SAFE_TO_SEND`, `CAUTION`, or `DO_NOT_SEND` plus `deliverabilityScore` (0–100) and explicit `riskReasons[]`.
- **Live DNS MX & Mail Provider**: Identifies `Google Workspace`, `Microsoft 365`, `Proofpoint`, `Mimecast`, `Barracuda`, `Cisco IronPort`, `Zoho Mail`, `Proton Mail`, `Amazon SES`, and flags `isEnterpriseGateway`.
- **SPF Strictness & DMARC Policy**: Parses `spfStrictness` (`hardfail (-all)` / `softfail (~all)`) and `dmarcPolicy` (`reject` / `quarantine` / `none`).
- **List Hygiene Filters**: Flags `isB2B`, `isDisposable` (75+ burner domains), `isFreeProvider`, `isRoleAccount` (`info@`, `sales@`, `support@`), and `didYouMean` typos (`gmial.com` → `gmail.com`). Optional `excludeDisposable` and `onlySafeToSend` output filters.

---

## Input Example

```json
{
  "emails": ["hello@apify.com", "support@stripe.com", "test@mailinator.com"],
  "checkSpfDmarc": true,
  "excludeDisposable": false,
  "onlySafeToSend": false
}
```

---

## Output Example (Verified Live Run)

```json
{
  "email": "hello@apify.com",
  "status": "VALID",
  "recommendation": "SAFE_TO_SEND",
  "deliverabilityScore": 85,
  "syntaxValid": true,
  "didYouMean": null,
  "domain": "apify.com",
  "isB2B": true,
  "hasMx": true,
  "provider": "Google Workspace",
  "isEnterpriseGateway": false,
  "isDisposable": false,
  "isFreeProvider": false,
  "isRoleAccount": true,
  "hasSpf": true,
  "spfStrictness": "hardfail (-all)",
  "hasDmarc": true,
  "dmarcPolicy": "reject",
  "riskReasons": ["Role-based mailbox (higher spam-trap/unsubscribe risk)"]
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-email-verifier": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/bulk-email-domain-verifier-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-21-email-mx-verifier).
