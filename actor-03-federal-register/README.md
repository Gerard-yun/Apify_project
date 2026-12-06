# 🏛️ US Federal Register Regulations & Executive Orders API (MCP)

**Real-time access to official US government regulatory data for compliance teams, analysts, and AI agents.**

Monitor the **Federal Register** for rules, proposed rules, notices, and executive orders from the **SEC, FDA, FTC, Commerce, EPA**, and more—delivered as clean JSON or CSV with MCP support for AI agents like **Claude, Cursor, and n8n**.

**✅ Live official FederalRegister.gov v1 API**  
**✅ Pay-per-event pricing: $0.005/start + $0.004 per document**  
**✅ Filter by term, agency, document type, and date**  
**✅ Significant regulatory rules via EO 12866**  
**✅ MCP server for AI agent integration**

---

## 🎯 Key Features

### 📡 **Official Government Data**
Direct access to the live **FederalRegister.gov v1 API**—no scraping, no delays, no guesswork. Get the same data legal teams, government affairs professionals, and compliance officers rely on.

### 🔍 **Powerful Filtering**
- **Term search**: Find documents mentioning "tariff", "privacy", "AI regulation", or any keyword
- **Document types**: Filter by `RULE`, `PRORULE` (proposed rules), `NOTICE`, `PRESDOCU` (executive orders)
- **Agencies**: Focus on `SEC`, `FDA`, `Commerce`, `FTC`, `EPA`, or any federal agency
- **Date ranges**: Query by `publishedSince` and `publishedUntil`
- **Significant rules**: Use `significantOnly=true` to get EO 12866 economically significant rules

### 📊 **Structured Output**
Every document includes:
- **Title and abstract**
- **Effective date and comment deadline**
- **Docket ID** for tracking rulemaking
- **Agency and document type**
- **Official HTML/PDF URLs**
- **Clean JSON or CSV** with flattened fields

### 🤖 **MCP Server for AI Agents**
Built-in Model Context Protocol (MCP) server—query regulatory data from:
- **Claude** (Anthropic)
- **Cursor** (AI-powered IDE)
- **n8n** (workflow automation)
- **Any MCP-compatible AI agent**

Ask natural language questions like: *"Show me all FDA rules from the last 7 days"* or *"Find proposed rules from Commerce mentioning semiconductor tariffs"*

---

## 💼 Use Cases

### 1️⃣ **Corporate Legal & Compliance**
Monitor new regulations affecting your industry in real time. Set alerts for rule proposals, track comment periods, and export to CSV for compliance documentation.

**Example**: A fintech compliance team monitors `documentTypes=RULE` from `agency=SEC` weekly to stay ahead of new requirements.

### 2️⃣ **Trade & Tariff Analysis**
Track executive orders and Commerce Department rules that impact import/export, tariffs, and trade policy.

**Example**: An equity analyst queries `term=tariff` and `agency=Commerce` to identify policy shifts before they hit markets.

### 3️⃣ **Macro & Equity Investing**
Get early signals on regulatory changes from **SEC, FDA, FTC, Commerce** that could move markets. Filter by economically significant rules (`significantOnly=true`) to focus on high-impact regulations.

**Example**: A hedge fund tracks `documentTypes=PRORULE` from `agency=EPA` to anticipate environmental compliance costs for portfolio companies.

### 4️⃣ **Government Affairs & Policy Monitoring**
Stay informed on regulations affecting your industry or clients. Build automated reports for stakeholders.

**Example**: A consulting firm builds an n8n workflow that queries new FDA notices daily and sends a Slack digest to healthcare clients.

### 5️⃣ **AI Agent Integration (MCP)**
Connect to Claude, Cursor, or n8n via MCP and query regulatory data with natural language. No API documentation needed—just ask.

**Example**: A developer integrates this actor into an MCP server. Users type: *"Find all proposed rules from the last 30 days mentioning 'artificial intelligence'"* and get instant JSON results.

---

## 🚀 Quick Start

### Input JSON Example

```json
{
  "term": "artificial intelligence",
  "documentTypes": ["RULE", "PRORULE"],
  "agencies": ["SEC", "Commerce"],
  "publishedSince": "2025-11-01",
  "publishedUntil": "2025-12-07",
  "significantOnly": false,
  "limit": 50
}
```

### Output JSON Example

```json
{
  "total": 127,
  "documents": [
    {
      "documentNumber": "2025-24567",
      "title": "AI Governance Framework for Financial Services",
      "type": "RULE",
      "agency": "SEC",
      "abstract": "Final rule establishing AI oversight requirements for publicly traded companies...",
      "publishedDate": "2025-12-05",
      "effectiveDate": "2026-01-15",
      "commentDeadline": "2026-02-01",
      "docketId": "SEC-2025-0123",
      "htmlUrl": "https://www.federalregister.gov/documents/2025/12/05/2025-24567/ai-governance-framework",
      "pdfUrl": "https://www.govinfo.gov/content/pkg/FR-2025-12-05/pdf/2025-24567.pdf",
      "significant": true
    }
  ]
}
```

---

## 💰 Pricing

**Pay-Per-Event: Only pay for what you use**

| Event Type | Price |
|------------|-------|
| **Actor Start** | $0.005 |
| **Per Document Retrieved** | $0.004 |

### Example Costs

| Scenario | Documents | Total Cost |
|----------|-----------|------------|
| Quick compliance check | 10 | $0.045 |
| Weekly regulatory digest | 100 | $0.405 |
| Comprehensive agency review | 1,000 | $4.005 |
| Full historical search | 10,000 | $40.005 |

**No subscriptions. No minimums. Cancel anytime.**

---

## 🔧 API Reference

### Input Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `term` | string | Search keyword(s) | `"tariff"`, `"AI regulation"` |
| `documentTypes` | array | Filter by type: `RULE`, `PRORULE`, `NOTICE`, `PRESDOCU` | `["RULE", "PRORULE"]` |
| `agencies` | array | Filter by agency slug | `["SEC", "FDA", "Commerce"]` |
| `publishedSince` | string | Start date (YYYY-MM-DD) | `"2025-11-01"` |
| `publishedUntil` | string | End date (YYYY-MM-DD) | `"2025-12-07"` |
| `significantOnly` | boolean | Only EO 12866 economically significant rules | `true` |
| `limit` | integer | Max documents to return (default: 100) | `50` |

### Output Format

- **JSON**: Default output with nested document objects
- **CSV**: Flat CSV export with one row per document
- **All fields**: Title, abstract, effective date, comment deadline, docket ID, official URLs

---

## 🤖 MCP Integration

### For Claude / Cursor / n8n

1. **Deploy this actor** via Apify
2. **Get your MCP endpoint URL** from the actor settings
3. **Add to your MCP client config**:

```json
{
  "mcpServers": {
    "federal-register": {
      "url": "https://api.apify.com/v2/acts/federal-register-regulatory-mcp/mcp"
    }
  }
}
```

4. **Start querying** with natural language:

> *"Show me all FDA rules from the last week"*  
> *"Find proposed Commerce rules mentioning semiconductors"*  
> *"What are the comment deadlines for SEC rules in December?"*

---

## ❓ FAQ

**Q: Is this official government data?**  
A: Yes. We query the live **FederalRegister.gov v1 API**—the same source used by legal professionals and government agencies.

**Q: Can I export to CSV?**  
A: Yes. All outputs include both JSON and CSV formats. CSV is flat and ready for Excel/Sheets.

**Q: What are "significant" rules?**  
A: Rules designated as economically significant under **Executive Order 12866** (typically rules with >$100M economic impact). Use `significantOnly=true` to filter.

**Q: How fast is the data?**  
A: Real-time. The Federal Register publishes documents daily; our API reflects new publications within minutes.

**Q: Can I get PDF or HTML versions?**  
A: Yes. Every output includes `htmlUrl` and `pdfUrl` fields with official government document links.

**Q: Do you support webhook/push notifications?**  
A: Not yet—this actor is request-response only. For continuous monitoring, set up a scheduled task in Apify or n8n.

**Q: What about rate limits?**  
A: None on our end. We're backed by the official FederalRegister.gov API, which has generous limits. Fair use applies.

---

## 🔗 Related Resources

- **Official Federal Register**: https://www.federalregister.gov/
- **FederalRegister.gov API Docs**: https://www.federalregister.gov/developers/documentation/api/v1
- **Executive Order 12866**: https://www.archives.gov/federal-register/executive-orders/12866
- **MCP Protocol**: https://modelcontextprotocol.io/

---

## 📄 License

This actor uses the **public FederalRegister.gov API** and complies with all terms of service. No scraping, no violations.

---

## 🆘 Support

- **Issues**: Use Apify issue tracker
- **Docs**: This README + official FederalRegister.gov API docs
- **MCP help**: See [MCP integration guide](https://modelcontextprotocol.io/)

---

**Built for compliance teams, analysts, and AI agents who need reliable, real-time regulatory intelligence.**

*Last updated: 2026-12-07*