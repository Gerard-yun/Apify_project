# US FDA Drug, Food & Device Recalls API (MCP)

**Live official FDA recall data — drugs, food, and medical devices — with a built-in MCP server.**

Query all active US FDA recalls in one call. Built for AI agents (Claude, Cursor, n8n) via MCP, and for developers via plain JSON/CSV APIs. Pay-Per-Event pricing — you only pay for what you fetch.

## Why This Actor?

| Problem | Solution |
|---------|----------|
| FDA recall data is scattered across multiple endpoints | Single unified API for drugs, food, and devices |
| Building FDA integration takes weeks | Works in minutes via MCP or REST |
| AI agents can't access live recall data | Native MCP server — Claude queries recalls in real time |
| Expensive per-request pricing | Pay-Per-Event: $0.005/start + $0.004/recall |

## Key Features

- 🔄 **Live Data** — Real-time queries to the official openFDA Enforcement API
- 💊 **Drug, Food & Device** — One Actor covers all three recall types
- 🤖 **MCP Server Built-In** — Connect Claude, Cursor, or any MCP-compatible client
- 🔍 **Powerful Filters** — Classification (I/II/III), status, recalling firm, keywords, date range
- 📦 **Flexible Output** — Flattened JSON or CSV
- 💰 **Pay-Per-Event** — No monthly commitment; pay only for usage

## Use Cases

### For Pharma QA & Regulatory Teams
Monitor FDA recalls for your drug portfolio automatically. Get instant alerts when a Class I recall (highest severity) is issued for a competitor's product — or yours.

### For Food Safety & Supply Chain Managers
Track food recalls by recalling firm, keyword, or date. Verify supplier compliance and protect your brand from contaminated ingredients.

### For Biotech & Healthcare Investors
Due diligence on clinical-stage companies: search recall history by firm name before investing. Spot systemic quality issues early.

### For AI Agent Developers
Build recall-aware agents. Your AI assistant can answer "Were there any Class I device recalls last month?" with live data via MCP.

### Example: MCP Query for Claude
Connect your MCP client to this Actor, then ask:

```
User: Show me Class I drug recalls from the past 30 days
```

Claude calls the MCP tool → filters results → returns structured recall data. No manual API work.

## Input

```json
{
  "searchType": "drug",
  "filters": {
    "classification": "Class I",
    "status": "Active",
    "searchKeyword": "acetaminophen",
    "recallingFirm": "",
    "reportDateSince": "2026-11-01"
  },
  "maxResults": 100,
  "outputFormat": "json"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `searchType` | string | `drug`, `food`, or `device` |
| `filters.classification` | string | `Class I`, `Class II`, `Class III` |
| `filters.status` | string | Recall status (e.g., `Active`, `Terminated`) |
| `filters.searchKeyword` | string | Free-text search across recall fields |
| `filters.recallingFirm` | string | Exact or partial firm name |
| `filters.reportDateSince` | string | ISO date (YYYY-MM-DD) |
| `maxResults` | number | Max recalls to return (default 100) |
| `outputFormat` | string | `json` or `csv` |

## Output

```json
[
  {
    "recallNumber": "D-1234-2026",
    "classification": "Class I",
    "status": "Active",
    "recallingFirm": "Example Pharma Inc.",
    "productDescription": "Acetaminophen 500mg tablets",
    "reportDate": "2026-11-15",
    "reasonForRecall": "Contamination detected",
    "state": "nationwide"
  }
]
```

## Pricing

| Metric | Price |
|--------|-------|
| Actor start | $0.005 |
| Per recall returned | $0.004 |

**Example costs:**

| Scenario | Cost |
|----------|------|
| 1 start + 50 recalls | $0.205 |
| 1 start + 500 recalls | $2.005 |
| 10 starts + 1,000 recalls | $4.05 |

No subscription. No minimum spend. Pay only for data you actually receive.

## How to Use

### Option 1: REST API (developers)
Call the Actor via the Apify API with your input JSON. Results arrive as flattened JSON or CSV.

### Option 2: MCP (AI agents)
Add this Actor as an MCP server in your client configuration:

```json
{
  "mcpServers": {
    "fda-recalls": {
      "url": "https://mcp.apify.com/openfda-recalls-enforcement-mcp"
    }
  }
}
```

Now your AI agent can query live FDA recall data conversationally.

### Option 3: Scheduled Runs
Set up a daily or weekly scheduled run to monitor recalls automatically. Export to CSV for compliance records.

## FAQ

**Q: Is this official FDA data?**
A: Yes. This Actor queries the official openFDA Enforcement API maintained by the FDA. Data is as live as FDA's public system.

**Q: What's the difference between Class I, II, and III?**
A: Class I = reasonable probability of serious harm or death. Class II = temporary or reversible health consequence. Class III = unlikely to cause harm but violates FDA regulations.

**Q: Can I filter by multiple firms at once?**
A: Single-firm filtering is supported per request. Use scheduled runs or batch calls for multi-firm monitoring.

**Q: How often is the data updated?**
A: Data reflects FDA's live Enforcement database. Recall publication can lag by hours depending on FDA processing.

**Q: Is there a free tier?**
A: Apify's free plan includes $5/month credit — enough for ~1,250 recalls or ~1,000 starts.

**Q: Can I use this in a commercial product?**
A: Yes. Pay-Per-Event pricing has no usage caps. Build into your SaaS, dashboard, or internal tools freely.

---

**Slug:** `openfda-recalls-enforcement-mcp`  
**Category:** API · Healthcare · MCP  
**Pricing Model:** Pay-Per-Event
