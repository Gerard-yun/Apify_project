# NIH RePORTER Biotech & Medical Grants API (MCP)

**[Apify Store](https://apify.com) › nih-reporter-grants-mcp**

> **Turn newly funded NIH labs into pipeline — before your competitors know they exist.**
> Live official NIH RePORTER v2 data, AI-agent ready via MCP. Filter by search terms, state, award size, fiscal year, or active status. Get clean, flat JSON/CSV with PI names, institutions, dollar amounts, funding institutes, and direct links to reporter.nih.gov. Pay only for what you pull: $0.005/run + $0.005 per grant.

---

## Why This Actor?

- **Newly funded labs are the #1 B2B lead source** for life-science tools, lab equipment, CROs, and reagents — they just won millions of dollars and must spend it fast.
- **Official source, zero scraping risk.** We query the official NIH RePORTER v2 API directly. No brittle HTML parsing, no rate-limit surprises.
- **AI-agent native.** One MCP (Model Context Protocol) connection plugs straight into Claude, Cursor, n8n, or any MCP-compatible agent — no custom integration code.
- **Pay-per-event pricing.** No monthly subscription. $0.005 to start a run + $0.005 per grant returned. Scale exactly when you need data.

---

## Key Features

| Feature | What You Get |
|---|---|
| **Live official NIH data** | Real-time queries against the official NIH RePORTER v2 REST API |
| **searchText filtering** | Find grants by disease area, technology, term, or PI keyword |
| **Fiscal year filtering** | Target specific fiscal years (e.g., FY2025 awards = brand-new money) |
| **Organization filtering** | Filter by `organizationName` and `orgStates` (e.g., all Massachusetts biotechs) |
| **Award size filtering** | `minAwardAmount` — focus on R01s, U01s, SBIRs, and other high-value awards |
| **Active projects only** | `activeProjectsOnly` flag to skip completed/terminated projects |
| **Clean flat output** | Flattened JSON or CSV: PI name, institution, city/state, award amount, funding institute (NICHD, NCI, NIDDK…), award ID, and **direct reporter.nih.gov URL** |
| **MCP server built in** | Standard Model Context Protocol endpoint — use from Claude Desktop, Cursor, n8n, or custom agents |
| **Pay-Per-Event pricing** | $0.005/run + $0.005/grant. No subscription, no hidden fees |

---

## Use Cases

### 🔬 Life-Science & Lab-Equipment Sales Teams
- Query `searchText: "proteomics"`, `minAwardAmount: 500000`, `activeProjectsOnly: true` → get the exact PIs who just received funding for your product category.
- Filter by `orgStates: "MA,CA,WA"` for territory-focused prospecting.
- Feed the CSV export straight into your CRM or sequencing tool.

### 💊 Pharma BD & Licensing Teams
- Track competitive landscape: which institutions are winning grants in your target indication?
- Monitor SBIR/STTR awards for licensing and partnership opportunities.
- Alert on new awards above a threshold and contact PIs while budget is fresh.

### 📈 Biotech VCs & Analysts
- Quantify funding flow by institute, state, and fiscal year.
- Identify breakout labs before they raise Series A.
- Build deal-flow reports from structured award data.

### 🎓 Academic Researchers
- Find collaborators and funding benchmarks in your field.
- Analyze funding trends by NICHD/NCI/NIDDK institute over time.

### 🤖 AI Agent Developers (MCP)
Connect your AI agent in minutes — no wrapper code needed:

```json
// Example: Claude / Cursor MCP config
{
  "mcpServers": {
    "nih-reporter-grants": {
      "command": "npx",
      "args": ["-y", "apify-mcp-server"],
      "env": {
        "APIFY_TOKEN": "<your-apify-token>",
        "ACTOR_NAME": "nih-reporter-grants-mcp"
      }
    }
  }
}
```

Then ask your agent:
> *"Find active NIH grants over $1M for gene therapy in California, FY2025."*

The agent calls the MCP tool with `{ "searchText": "gene therapy", "minAwardAmount": 1000000, "orgStates": "CA", "fiscalYears": "2025", "activeProjectsOnly": true }` and returns a clean table of PI names, institutions, award amounts, and reporter.nih.gov links.

---

## Input

```json
{
  "searchText": "CAR-T cell therapy",
  "fiscalYears": "2024,2025",
  "organizationName": "Harvard",
  "orgStates": "MA",
  "minAwardAmount": 500000,
  "activeProjectsOnly": true,
  "outputFormat": "json"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `searchText` | string | no | Keyword(s) — disease, technology, term, or PI name |
| `fiscalYears` | string | no | Comma-separated fiscal years (e.g., `"2024,2025"`) |
| `organizationName` | string | no | Filter by institution name (partial match) |
| `orgStates` | string | no | Comma-separated state codes (e.g., `"MA,CA"`) |
| `minAwardAmount` | number | no | Minimum award dollar amount |
| `activeProjectsOnly` | boolean | no | Exclude completed/terminated projects |
| `outputFormat` | string | no | `json` or `csv` (default: `json`) |

## Output

One flat record per grant — ready for CRM, spreadsheets, or analysis:

```json
{
  "pi_name": "Dr. Jane Smith",
  "organization": "Harvard University",
  "city": "Boston",
  "state": "MA",
  "award_amount": 1250000,
  "funding_institute": "NCI",
  "award_id": "1R01CA123456-01A1",
  "fiscal_year": 2025,
  "project_start": "2024-09-15",
  "project_end": "2029-08-31",
  "active": true,
  "reporter_url": "https://reporter.nih.gov/search/..."
}
```

CSV export produces the same fields as a header row for instant import into Excel, Sheets, or your CRM.

---

## Pricing

**Pay-Per-Event — no subscription, cancel anytime.**

| Event | Price |
|---|---|
| Actor start (run) | **$0.005** |
| Per grant returned | **$0.005** |

**Example costs:**

| Query | Grants returned | Total cost |
|---|---|---|
| Broad search, 1 page | 20 | $0.105 |
| Targeted search, 500 grants | 500 | $2.505 |
| Monthly prospecting batch, 5,000 grants | 5,000 | $25.025 |

Compare: a single NIH R01 award averages $300K+. One converted lead pays for thousands of queries.

---

## FAQ

**Is this official NIH data?**
Yes. We query the official NIH RePORTER v2 API directly — the same public database at [reporter.nih.gov](https://reporter.nih.gov). No scraping, no stale caches.

**How fast is the data?**
RePORTER updates nightly from NIH's reporting systems. This actor returns live results at query time.

**Can I pipe results into my CRM or AI agent?**
Yes — flat JSON and CSV are export-friendly, and the built-in MCP server works with Claude, Cursor, n8n, and any MCP-compatible client.

**What states/fiscal years can I filter?**
All US states and territories, and all fiscal years available in RePORTER (currently FY1980s → present).

**Is there a free tier?**
Pay-Per-Event means you pay only for what you use — $0.005/run + $0.005/grant. Apify's free credits typically cover hundreds of grants at zero cost while you evaluate.

**Need custom fields or bulk scheduling?**
Open an issue on the Actor page or contact the developer — scheduled runs and webhook delivery available on request.

---

## Keywords

`NIH RePORTER API` · `NIH grants database` · `biotech lead generation` · `lab equipment sales leads` · `pharma BD intelligence` · `grant funding data` · `MCP server` · `Model Context Protocol` · `Claude AI integration` · `Cursor MCP` · `n8n automation` · `R01 grant tracking` · `SBIR awards` · `funding institute data` · `PI contact data` · `Apify Actor` · `life science sales intelligence`

---

*Built by developers who understand B2B data pipelines. Questions? Open an issue or message via Apify.*