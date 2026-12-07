# US FDA Prescription Drug Labels & Safety Warnings API (MCP)

[![Apify](https://img.shields.io/badge/Apify_Store-Actor-9966FF?logo=apify)](https://apify.com)
[![OpenFDA](https://img.shields.io/badge/Data-Official%20US%20FDA%20openFDA-blue)](https://open.fda.gov)
[![MCP Ready](https://img.shields.io/badge/MCP-Claude%20%7C%20Cursor%20%7C%20n8n-green)](https://modelcontextprotocol.io)

**Get structured, regulation-grade FDA drug label data — instantly. No API key wrangling, no complex SPL parsing. Just search by drug name and get clean, flattened JSON with safety warnings, dosage, interactions, and contraindications.**

Built for developers integrating FDA drug data into AI agents, healthcare apps, and regulatory tools.

---

## 🚀 Why This Actor?

Parsing FDA Structured Product Labeling (SPL) XML is painful. The raw openFDA API is fragmented, slow, and returns massive nested JSON blobs. **This Actor solves that.**

- ✅ **100% Official Data**: Pulls directly from the live US FDA SPL Drug Labeling API (openFDA).
- ✅ **MCP-Ready**: Designed for seamless integration with Claude, Cursor, and n8n.
- ✅ **Safety-First**: Automatically surfaces **Boxed Warnings** (the FDA's highest severity alert) so your app never misses critical safety data.
- ✅ **Instant Setup**: No FDA API key registration required. One click to start.
- ✅ **Pay-Per-Event**: Pricing aligns with your usage. No monthly subscriptions.

---

## 🔑 Key Features

| Feature | Description |
|---------|-------------|
| **Smart Search** | Search by `brandName` (e.g., Ozempic), `genericName` (e.g., semaglutide), `manufacturer`, or `indicationKeyword` (e.g., "diabetes"). |
| **Boxed Warning Filter** | Set `boxedWarningOnly: true` to instantly retrieve only drugs with FDA Black Box Warnings. Critical for safety compliance. |
| **Flattened Output** | Get clean, normalized JSON/CSV. No nested XML or SPL parsing headaches. |
| **Comprehensive Fields** | Includes: Indications, Boxed Warnings, Contraindications, Dosage & Administration, Adverse Reactions, Drug Interactions, NDC Codes, and DailyMed Links. |
| **MCP Integration** | Native Model Context Protocol support for AI agents (Claude Desktop, Cursor, n8n). |
| **High Performance** | Cached, paginated, and rate-limited optimally by Apify infrastructure. |

---

## 💼 Use Cases

### 1. Medical AI Agent (MCP)
**Scenario**: A healthcare assistant built with Claude or Cursor needs to verify drug safety before answering user questions.

**Workflow**:
1. User asks: *"What are the safety warnings for Wegovy?"*
2. AI Agent calls this Actor via MCP tool.
3. Actor returns structured JSON with `boxedWarnings` and `contraindications`.
4. Agent synthesizes a safe, cited response.

**Input Example (MCP Tool Call)**:
```json
{
  "searchType": "brand",
  "brandName": "Wegovy",
  "boxedWarningOnly": true,
  "limit": 5
}
```

### 2. Pharmacy App Drug Interaction Checker
**Scenario**: A patient-facing app checks for interactions between prescribed medications.

**Workflow**:
1. User inputs current meds.
2. App queries this Actor for each medication.
3. Flattened JSON provides `drugInteractions` and `contraindications` for UI display.

### 3. Pharma Regulatory & Pharmacovigilance
**Scenario**: A biotech analyst tracks adverse reaction profiles for competitive intelligence.

**Workflow**:
1. Search by `manufacturer` or `activeIngredient`.
2. Export CSV for analysis of `adverseReactions` across similar drugs.
3. Monitor new label updates via DailyMed links included in output.

### 4. Telehealth Pre-Screening
**Scenario**: A telehealth platform vets prescriptions for formulary compatibility.

**Workflow**:
1. Check `NDC codes` against formulary.
2. Verify `indications` match approved uses.
3. Flag drugs with `boxedWarnings` for pharmacist review.

---

## 📥 Input Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `searchType` | string | ✅ | One of: `brand`, `generic`, `manufacturer`, `indication`, `ndc` |
| `brandName` | string | if searchType=brand | Brand name (e.g., "Ozempic", "Keytruda") |
| `genericName` | string | if searchType=generic | Generic/active ingredient (e.g., "semaglutide") |
| `manufacturer` | string | if searchType=manufacturer | Manufacturer or labeler name |
| `indicationKeyword` | string | if searchType=indication | Disease/condition keyword (e.g., "type 2 diabetes") |
| `ndcCode` | string | if searchType=ndc | National Drug Code |
| `boxedWarningOnly` | boolean | ❌ | If `true`, returns only drugs with FDA Boxed Warnings |
| `limit` | integer | ❌ | Max results (default: 10, max: 100) |
| `outputFormat` | string | ❌ | `json` or `csv` (default: `json`) |

---

## 📤 Output Example

```json
{
  "brandName": "Ozempic",
  "genericName": "semaglutide",
  "manufacturer": "Novo Nordisk Inc.",
  "ndcCode": "0169-2221",
  "dailyMedLink": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=...",
  "indications": [
    "Type 2 diabetes mellitus",
    "Reduce risk of cardiovascular events"
  ],
  "boxedWarnings": [
    "Risk of thyroid C-cell tumors"
  ],
  "contraindications": [
    "Personal or family history of medullary thyroid carcinoma",
    "Multiple Endocrine Neoplasia syndrome type 2"
  ],
  "dosage": "0.25 mg subcutaneous injection once weekly...",
  "adverseReactions": [
    "Nausea",
    "Diarrhea",
    "Vomiting"
  ],
  "drugInteractions": [
    "May increase risk of hypoglycemia with sulfonylureas"
  ]
}
```

---

## 💰 Pricing

**Pay-Per-Event** — No subscription. No hidden fees.

| Event | Price |
|-------|-------|
| **Actor Start** | $0.005 |
| **Per Label Retrieved** | $0.005 |

**Example Costs**:
- Search "Ozempic" (10 results): **$0.005 + 10 × $0.005 = $0.055**
- Search with `boxedWarningOnly=true` (5 results): **$0.005 + 5 × $0.005 = $0.030**
- Bulk analysis (100 labels): **$0.005 + 100 × $0.005 = $0.505**

*You only pay for what you use. Cancel anytime.*

---

## ❓ FAQ

**Q: Is this data real-time from the FDA?**
A: Yes. This Actor queries the live openFDA SPL Drug Labeling API. Data freshness matches FDA's update schedule.

**Q: Do I need an FDA API key?**
A: No. We handle authentication. You just run the Actor.

**Q: Can I use this with Claude or Cursor?**
A: Absolutely. Use the MCP integration to expose this Actor as a tool for your AI agent. See the [MCP docs](https://modelcontextprotocol.io) for setup.

**Q: What's the difference between `brandName` and `genericName`?**
A: `brandName` is the trade name (e.g., "Ozempic"). `genericName` is the active ingredient (e.g., "semaglutide"). Use `searchType` to specify which field to query.

**Q: Can I get CSV output?**
A: Yes. Set `outputFormat: "csv"` to get a flat CSV file for Excel or data analysis.

**Q: How do I filter for drugs with Black Box Warnings?**
A: Set `boxedWarningOnly: true`. This is critical for safety compliance and risk assessment.

**Q: Is there a rate limit?**
A: We respect FDA API rate limits automatically. For high-volume requests, contact us for enterprise options.

---

## 🔗 Links

- **Data Source**: [openFDA SPL Drug Labeling](https://open.fda.gov/data/druglabels/)
- **MCP Protocol**: [Model Context Protocol](https://modelcontextprotocol.io)
- **Support**: [Apify Issue Tracker](https://github.com/apify)

---

## 📄 License

This Actor is provided by [Your Company Name]. Data is sourced from public US FDA openFDA APIs. Ensure compliance with FDA terms of use for commercial applications.

---

**Ready to integrate FDA drug safety data into your app?**

[![Run in Apify](https://img.shields.io/badge/Run%20in-Apify%20Store-9966FF?style=for-the-badge&logo=apify)](https://apify.com)

*Last updated: December 2026*