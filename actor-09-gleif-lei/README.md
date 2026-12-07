# GLEIF Global Legal Entity & LEI KYC API (MCP)

**Apify Store Actor · `gleif-global-lei-kyc-mcp`**

> Verify any company in seconds. 2.5M+ global legal entities via the official GLEIF LEI database — no API key needed, no infrastructure required. Built for fintechs, banks, compliance teams, and AI agents.

---

## Why This Actor?

| | |
|---|---|
| **Data source** | Official GLEIF Global LEI System (v1 API) — the same source used by regulators worldwide |
| **Coverage** | 2,500,000+ active legal entities across every ISO 3166 country |
| **Latency** | Sub-second query response |
| **MCP-ready** | Direct integration with Claude, Cursor, n8n, and any MCP-compatible agent |
| **Pay-Per-Event** | $0.005 / start + $0.004 / entity — pay only for what you query |

---

## Key Features

- 🔍 **Dual search mode** — fuzzy company name search *or* exact 20-character LEI code lookup
- 🌍 **Filter by country** — narrow results to any jurisdiction (US, GB, DE, JP, KR, …)
- 📋 **Filter by registration status** — `ISSUED`, `LAPSED`, or `RETIRED` entities only
- 📊 **Clean output** — flattened JSON and CSV with all fields, no nested objects to parse
- 🔗 **Direct GLEIF links** — every record includes the official `https://gleif.org/...` URL for audit trails
- 🤖 **MCP server built-in** — call this Actor as a tool from any AI agent via the Model Context Protocol
- 📈 **Real-time** — results reflect the live GLEIF database, not a stale snapshot

---

## Use Cases

### 1. KYC / AML Compliance
Verify that a counterparty entity exists, check its registration status, and confirm its legal address and jurisdiction before onboarding.

### 2. B2B Vendor Risk Management
Screen a supplier's legal identity, check if their LEI has lapsed, and flag entities about to expire — all before issuing a purchase order.

### 3. Corporate Registry Research
Map ownership chains, find all entities in a given country or status, and export to CSV for due diligence files.

### 4. AI Agent Tool (MCP)
Expose GLEIF entity verification as a native tool to Claude, Cursor, n8n, or any MCP client. Your AI agent can look up a company's legal status mid-conversation.

**Example MCP integration (Claude Desktop / n8n):**
```json
{
  "tool": "gleif-global-lei-kyc-mcp",
  "input": {
    "query": "JPMorgan Chase",
    "country": "US",
    "status": "ISSUED",
    "limit": 5
  }
}
```

---

## Input

```json
{
  "query": "JPMorgan Chase",
  "lei": "",
  "country": "US",
  "status": "ISSUED",
  "limit": 10,
  "outputFormat": "json"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | conditional | Company name (fuzzy search). Required if `lei` is empty. |
| `lei` | string | conditional | Exact 20-character LEI code. Required if `query` is empty. |
| `country` | string | no | ISO 3166-1 alpha-2 country code filter (e.g. `US`, `GB`, `DE`, `JP`) |
| `status` | string | no | `ISSUED` \| `LAPSED` \| `RETIRED` — filter by registration status |
| `limit` | integer | no | Max results to return (default: 10, max: 100) |
| `outputFormat` | string | no | `json` or `csv` (default: `json`) |

---

## Output

```json
{
  "data": [
    {
      "lei": "5493001KJTIIGC8Y1R12",
      "entityName": "JPMorgan Chase & Co.",
      "legalAddress": "383 Madison Avenue, New York, NY 10179, US",
      "headquartersAddress": "270 Park Avenue, New York, NY 10017, US",
      "jurisdiction": "US-NY",
      "registrationStatus": "ISSUED",
      "initialRegistrationDate": "2012-11-15",
      "renewalDate": "2026-11-15",
      "bicCodes": ["CHASUS33", "CHASUS33XXX"],
      "gleifUrl": "https://gleif.org/entity/5493001KJTIIGC8Y1R12"
    }
  ],
  "meta": {
    "totalResults": 1,
    "source": "GLEIF v1 API",
    "timestamp": "2026-12-08T00:00:00Z"
  }
}
```

---

## Pricing

Pay-Per-Event — no monthly subscription, no minimum commitment.

| Event | Price |
|-------|-------|
| Actor start | **$0.005** |
| Per entity returned | **$0.004** |
| **Example: 100 entities** | **$0.405** |
| **Example: 1,000 entities** | **$4.005** |

No result? No per-entity charge. You only pay for data you receive.

---

## FAQ

**Q: Is this data the official GLEIF LEI database?**
A: Yes. This Actor queries the official GLEIF Global LEI System v1 API directly. Results match what regulators and compliance teams see.

**Q: Can I search by company name?**
A: Yes — use the `query` field for fuzzy name search, or the `lei` field for exact 20-character LEI lookup. Both are supported in a single call.

**Q: What is MCP and how do I use it here?**
A: The Model Context Protocol (MCP) lets AI agents like Claude or n8n call external tools natively. This Actor exposes an MCP endpoint so your agent can verify a company's legal status mid-workflow without any custom code.

**Q: Can I filter by registration status?**
A: Yes. Pass `status: "ISSUED"`, `"LAPSED"`, or `"RETIRED"` to restrict results. Useful for flagging entities whose LEI has expired.

**Q: What file formats are available?**
A: Both JSON and CSV. Set `outputFormat: "csv"` to receive a flat CSV ready for import into Excel, Sheets, or your compliance database.

**Q: Is there a free tier?**
A: The first 100 entities each billing period are free. After that, Pay-Per-Event applies at the rates above.

---

## Quick Start

1. **Buy the Actor** on the Apify Store (no contract required).
2. **Run it** from the Apify console or via API:
   ```bash
   curl -X POST "https://api.apify.com/v2/acts/gleif-global-lei-kyc-mcp/runs" \
     -H "Content-Type: application/json" \
     -d '{"query": "Siemens AG", "country": "DE", "limit": 5}'
   ```
3. **Or connect via MCP** to Claude, Cursor, or n8n and call it as a native tool.

---

*Data source: [GLEIF Global LEI System](https://www.gleif.org/) · Official v1 API · Updated in real time.*