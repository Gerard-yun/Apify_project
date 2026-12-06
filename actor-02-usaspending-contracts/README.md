# USASpending Federal Contracts & Grants API (MCP)

**The fastest way to query live federal contract and grant data — built for sales teams, equity analysts, and AI developers who need answers, not spreadsheets.**

Stop guessing which agencies are spending billions. Stop digging through PDFs and CSV dumps. Get structured, real-time award data from the official US Treasury USASpending.gov v2 API with one call.

---

## Key Features

- **Live Official Data** — Queries the authoritative USASpending.gov v2 API maintained by the US Treasury. No stale datasets, no scraping.
- **MCP Protocol Support** — Works natively with Model Context Protocol (MCP) agents including Claude, Cursor, n8n, and custom LLM pipelines.
- **Granular Filtering** — Filter by recipient name, awarding agency (DoD, NASA, HHS, and 26+ others), award category (contracts, grants, IDVs, loans), NAICS code, date range, and min/max award amount.
- **Keyword Search** — Full-text search across recipient names, description fields, and award details.
- **Dual Output Formats** — Get flattened JSON or CSV with direct links to every award on usaspending.gov for instant verification.
- **Pay-Per-Event Pricing** — No subscriptions, no monthly fees. Pay $0.005 per search initiation + $0.005 per award returned. You only pay for what you actually use.

---

## Use Cases

### 🎯 GovCon Sales Teams
Identify agencies and primes receiving large contracts in your NAICS code before competitors. Track new award announcements and build targeted outreach lists for business development.

### 📈 Defense, AI, and Biotech Equity Analysts
Monitor public company government contract wins in real time. Track Palantir, Lockheed Martin, Microsoft, SpaceX, and hundreds of public companies receiving federal awards. Spot contract momentum before earnings reports.

### 🤖 AI Agent Developers
Build autonomous research agents with MCP. Let Claude, Cursor, or custom agents query federal award data programmatically without API key management or rate limit headaches.

### 📊 B2B Lead Generation
Discover companies receiving federal contracts in your target sector. Build prospect lists for government contractors, subcontractors, and grantees.

### 🏛️ Grant Researchers and Nonprofits
Track federal grant awards to identify funding opportunities, monitor competitor organizations, and analyze agency spending patterns.

---

## Example: AI Agent with MCP

Connect this Actor to an MCP-compatible agent (Claude, Cursor, n8n) to automate federal contract research:

```json
{
  "actor": "usaspending-federal-contracts-mcp",
  "input": {
    "recipientName": "Palantir",
    "awardingAgency": "DoD",
    "minAwardAmount": 1000000,
    "startDate": "2026-01-01",
    "endDate": "2026-12-07"
  }
}
```

Your agent receives structured award data instantly, ready for analysis, enrichment, or alerting workflows.

---

## Input Example

Query federal contracts for AI companies above $1M awarded by DoD in 2026:

```json
{
  "recipientName": "Palantir",
  "awardingAgency": "DoD",
  "awardCategory": "contracts",
  "minAwardAmount": 1000000,
  "startDate": "2026-01-01",
  "endDate": "2026-12-07",
  "naicsCode": "541511",
  "limit": 100
}
```

**All available input parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `recipientName` | string | Filter by recipient organization name (partial match supported) |
| `awardingAgency` | string | Filter by awarding agency code (DoD, NASA, HHS, ED, DOT, etc.) |
| `awardCategory` | string | Filter by award type: contracts, grants, idvs, loans, direct_payments |
| `keyword` | string | Full-text search across award descriptions and recipient names |
| `naicsCode` | string | Filter by NAICS industry code |
| `startDate` | string | Filter awards with action dates on or after this date (YYYY-MM-DD) |
| `endDate` | string | Filter awards with action dates on or before this date (YYYY-MM-DD) |
| `minAwardAmount` | number | Minimum total award amount in USD |
| `maxAwardAmount` | number | Maximum total award amount in USD |
| `limit` | number | Maximum number of awards to return (default: 100, max: 1000) |

---

## Output Example

```json
{
  "awards": [
    {
      "awardId": "CONT_AWARD_12345678",
      "recipientName": "PALANTIR TECHNOLOGIES INC",
      "recipientUei": "LSE5HMY0PRG7",
      "awardingAgency": "DEPARTMENT OF DEFENSE",
      "awardingAgencyCode": "DoD",
      "awardAmount": 45000000,
      "awardDate": "2026-03-15",
      "naicsCode": "541511",
      "naicsDescription": "CUSTOM COMPUTER PROGRAMMING SERVICES",
      "awardCategory": "contracts",
      "description": "Data analytics platform support for Army intelligence operations",
      "placeOfPerformanceCity": " Arlington",
      "placeOfPerformanceState": "VA",
      "usaspendingUrl": "https://www.usaspending.gov/award/CONT_AWARD_12345678"
    },
    {
      "awardId": "CONT_AWARD_87654321",
      "recipientName": "PALANTIR TECHNOLOGIES INC",
      "recipientUei": "LSE5HMY0PRG7",
      "awardingAgency": "DEPARTMENT OF DEFENSE",
      "awardingAgencyCode": "DoD",
      "awardAmount": 12500000,
      "awardDate": "2026-06-22",
      "naicsCode": "541511",
      "naicsDescription": "CUSTOM COMPUTER PROGRAMMING SERVICES",
      "awardCategory": "contracts",
      "description": "AI/ML decision support system for logistics optimization",
      "placeOfPerformanceCity": "Arlington",
      "placeOfPerformanceState": "VA",
      "usaspendingUrl": "https://www.usaspending.gov/award/CONT_AWARD_87654321"
    }
  ],
  "metadata": {
    "totalAwards": 2,
    "totalAwardAmount": 57500000,
    "queryTime": "2026-12-07T00:15:32Z",
    "apiVersion": "v2"
  }
}
```

---

## Pricing

This Actor uses **Pay-Per-Event** pricing. You pay only for searches you run and awards you receive. No subscriptions. No monthly minimums.

| Event | Price |
|-------|-------|
| **Search initiated** (one per run) | $0.005 |
| **Each award returned** | $0.005 |

**Pricing Examples:**

| Scenario | Awards Returned | Cost |
|----------|----------------|------|
| Quick keyword search, top 10 results | 10 | $0.055 |
| Targeted agency query, 100 awards | 100 | $0.505 |
| Broad NAICS search, 500 awards | 500 | $2.505 |
| Full dataset export, 1,000 awards | 1,000 | $5.005 |

Compare this to enterprise data subscriptions costing $500–$5,000/month. With Pay-Per-Event, you pay fractions of a cent per data point.

---

## FAQ

**Is this data official?**  
Yes. This Actor queries the live USASpending.gov v2 API maintained by the US Department of the Treasury. All data is public record federal award information.

**How fast is the data?**  
USASpending.gov updates daily. This Actor returns data as soon as it's available in the official API—typically within 24 hours of award publication.

**Can I filter by specific companies like Palantir, Lockheed Martin, or Microsoft?**  
Yes. Use the `recipientName` parameter for partial matching. Query "Palantir" returns all Palantir Technologies awards. Query "Lockheed" returns Lockheed Martin and related entities.

**What award categories are supported?**  
Contracts, grants, IDVs (Indefinite Delivery Vehicles), loans, and direct payments. Use the `awardCategory` parameter to filter.

**How do I connect to MCP agents?**  
This Actor supports the Model Context Protocol (MCP). Connect via Claude Desktop, Cursor, n8n, or any MCP-compatible agent framework. No API key management needed—your agent calls the Actor directly.

**Can I get CSV output instead of JSON?**  
Yes. Request CSV format in your input, and the Actor returns flattened CSV with headers and direct usaspending.gov URLs for each award.

**Are there rate limits?**  
No artificial rate limits. Query as fast as your workflow requires. The only constraint is the underlying USASpending.gov API availability (99.9%+ uptime, with daily maintenance windows during low-traffic hours).

**How do I track contract momentum for a public company?**  
Query by recipient name with date range filters. Compare award volume and total value across quarters to spot momentum shifts before earnings calls. Use NAICS codes to track sector-wide trends.

**What's the maximum result limit?**  
1,000 awards per query. For larger datasets, use date range chunking or multiple queries with different filters.

**Do you store my query data?**  
No. Queries are stateless. Your search parameters and results are not logged or retained beyond standard API access logs.

---

## Ready to Query Federal Award Data?

Stop paying for enterprise data subscriptions you don't need. Start with Pay-Per-Event pricing and only pay for what you use.

**[Run your first query now →](https://apify.com/your-username/usaspending-federal-contracts-mcp)**

---

**Keywords:** USASpending API, federal contracts API, government contracts data, federal grants API, DoD contracts, government spending data, GovCon sales intelligence, defense contractor data, federal award search, NAICS code search, MCP server, Model Context Protocol, AI agent tools, equity research data, contract tracking, US Treasury API, federal procurement data, government vendor database