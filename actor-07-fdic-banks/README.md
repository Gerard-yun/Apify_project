# FDIC US Bank Financials & Failures API (MCP)

> **The official FDIC BankFind data — in your workflow, in seconds.** Query 4,100+ US banks' live financials (assets, deposits, ROA, ROE, net income), historical bank failures, and full regulatory details with one API call. Built-in **MCP server** for Claude, Cursor, and n8n. Pay only for what you query — starting at **$0.005**.

---

## Why This Actor?

- ✅ **Live official FDIC data** via BankFind Suite API — not scraped, not stale
- ✅ **4,100+ US banks** covered, plus the complete historical failure database
- ✅ **AI-agent ready** with native MCP support — plug into Claude, Cursor, n8n, or any MCP client
- ✅ **Analyst-friendly output**: flattened JSON/CSV with full USD figures, ROA/ROE, regulator, website
- ✅ **Transparent Pay-Per-Event pricing**: $0.005 per start + $0.004 per bank. No subscriptions.

---

## Key Features

| Feature | Details |
|---|---|
| 🏦 **Bank Search** | Filter institutions by `bankName`, `state`, `activeOnly`, `minAssetsMillions` |
| 💥 **Bank Failures** | Query the full historical US bank failure database by state, date, and asset size |
| 📊 **Financial Metrics** | Full USD assets, deposits, equity, net income, ROA, ROE per institution |
| 🔀 **Sorting** | `sortBy`: `ASSET`, `DEP`, `ROA`, `ROE`, `NETINC` — build rankings instantly |
| 📤 **Export** | Flattened JSON or CSV — ready for Excel, dashboards, and ML pipelines |
| 🤖 **MCP Server** | Native Model Context Protocol integration for AI agents |
| ⚡ **One call** | No FDIC account, no API key juggling, no rate-limit surprises |

---

## Use Cases

### 🎯 Fintech & Banking Sales Teams
- Build targeted prospect lists: active banks in a state with assets between $100M–$1B
- Identify institutions with weak ROA or rising deposit concentration before outreach
- Enrich CRM records with verified FDIC financials and regulator info

### 📈 Bank Equity & Credit Analysts
- Screen the market: rank all US banks by ROE, ROA, or net income in one call
- Track sector stress: compare regional bank financials against the failure database
- Pull audit-ready source data for credit memos and research notes

### 🏦 Regional Bank Risk & Treasury Teams
- Benchmark your institution against peers by state and asset size
- Monitor deposit and equity trends across the regional bank segment

### 🛡️ Compliance Officers
- Verify institution status (`activeOnly`) and supervisory regulator per bank
- Maintain a compliance dataset of active institutions by state

### 🤖 AI Agent Developers (MCP)
Connect your AI agent directly to live FDIC data:

```json
{
  "mcpServers": {
    "fdic-banks": {
      "command": "npx",
      "args": ["-y", "@apify/fdic-us-banks-financials-mcp"]
    }
  }
}
```

Then ask Claude or Cursor:
> *"Which active banks in Texas have more than $1B in assets? Rank them by ROA."*

Your agent calls the FDIC API, filters, sorts, and returns clean results — no manual data work.

---

## Input

```json
{
  "mode": "institutions",
  "bankName": "Chino",
  "state": "CA",
  "activeOnly": true,
  "minAssetsMillions": 1000,
  "sortBy": "ASSET",
  "outputFormat": "json"
}
```

| Field | Type | Description |
|---|---|---|
| `mode` | string | `institutions` or `failures` — which FDIC dataset to query |
| `bankName` | string | Partial bank name filter (optional) |
| `state` | string | Two-letter US state code (optional) |
| `activeOnly` | boolean | Return only active institutions (default: true) |
| `minAssetsMillions` | number | Minimum total assets in USD millions (optional) |
| `sortBy` | string | `ASSET`, `DEP`, `ROA`, `ROE`, `NETINC` |
| `outputFormat` | string | `json` or `csv` |

## Output

```json
{
  "bankName": "Chino Commercial Bank, N.A.",
  "certId": "57645",
  "state": "CA",
  "active": true,
  "assetsUSD": 1234567890,
  "depositsUSD": 987654321,
  "equityUSD": 123456789,
  "netIncomeUSD": 12345678,
  "ROA": 1.12,
  "ROE": 10.05,
  "regulator": "OCC",
  "website": "https://www.chinocommbank.com"
}
```

Flattened one-object-per-bank schema — clean USD integers, no nesting. Export to CSV for immediate spreadsheet use.

---

## Pricing

Pay-Per-Event — you pay only for banks returned:

| Event | Price |
|---|---|
| Actor start | $0.005 |
| Per bank result | $0.004 |

**Example:** A query returning 150 banks costs **$0.605**. Screening 1,000 banks across states costs **~$4.01**. No monthly fees, no minimums.

---

## FAQ

**Is this official FDIC data?**
Yes — we query the official FDIC BankFind Suite API directly. Data updates as FDIC publishes it.

**How many banks are covered?**
4,100+ active US institutions, plus the complete historical US bank failure database.

**Can I use this with Claude or Cursor?**
Yes. The Actor includes a native MCP server. Add it to your MCP client config and query live FDIC data conversationally.

**Can I export to CSV?**
Yes — set `outputFormat: "csv"` and receive flat CSV ready for Excel, BI tools, or ML pipelines.

**What does a typical query cost?**
A state-level filter returning ~100 banks costs about $0.41. Full-market rankings of 4,000+ banks cost roughly $16. Pricing scales linearly — no surprises.

---

**Stop copying FDIC spreadsheets. Start querying bank data in real time.**

👉 Run the Actor, connect your MCP client, and get first results in seconds.