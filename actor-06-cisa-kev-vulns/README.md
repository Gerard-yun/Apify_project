# CISA KEV Cyber Vulnerability Intelligence API (MCP)

> **Stop guessing which CVEs to patch first. Every call returns only what CISA has proven is being exploited in the wild — live, flattened, and agent-ready.**

The **CISA KEV Cyber Vulnerability Intelligence API** gives security teams and AI agents direct access to the official U.S. Cybersecurity & Infrastructure Security Agency [Known Exploited Vulnerabilities (KEV) catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) — the only government-mandated list of vulnerabilities actively exploited by adversaries. Filter by vendor, product, keyword, ransomware flag, or date added, and receive clean, flattened JSON/CSV with remediation due dates, CWE classifications, and direct NVD links.

Built for **SOC analysts, DevSecOps engineers, CISOs, MSPs, cyber-insurance risk teams, and AI security agents using MCP** (Claude, Cursor, n8n).

---

## Why This Actor?

| Problem | This Actor |
|---|---|
| KEV catalog is huge and noisy | Server-side filtering by vendor, product, CVE ID, keyword, ransomware-only flag, and date added |
| Raw KEV JSON is hard to ingest | Flattened, schema-stable JSON + CSV output with due dates and required actions |
| Manual patch prioritization is slow | Only exploitable, in-the-wild CVEs — the shortlist that matters for compliance (BOD 22-01) and risk |
| AI agents can't query it | Native **MCP server mode** — plug into Claude, Cursor, or n8n and ask questions in plain English |

---

## Key Features

- 🇺🇸 **Live official CISA KEV data** — synced from the authoritative U.S. government source; never stale by design
- 🔍 **Precise filtering** — `vendor` (Microsoft, Cisco, Apple, Fortinet, Ivanti, …), `product`, `cveIds`, `keyword`, `ransomwareOnly`, `addedSince`
- 📋 **Compliance-ready output** — every entry includes CISA required action, due date, and CWE weaknesses
- 🤖 **MCP-native** — expose the catalog as a tool to AI security agents (Claude, Cursor, n8n) via Model Context Protocol
- 📤 **Flattened JSON + CSV export** — drop straight into SIEMs, GRC platforms, dashboards, or spreadsheets
- 🔗 **Direct NVD URLs** — one click from KEV entry to full NVD vulnerability detail
- 💸 **Pay-Per-Event pricing** — pay $0.005 per actor start + $0.004 per CVE returned. No results = no cost.
- ⚡ **Fast & reliable** — Apify-hosted infrastructure with monitoring, retries, and proxy support

---

## Use Cases

### 1. SOC / Vulnerability Management
Answer "what KEV entries affect our environment?" in seconds. Filter by vendor/product to build patch tickets ordered by CISA due date.

### 2. Cyber-Insurance Underwriting & Risk Assessment
Quantify exploited-vulnerability exposure across an insured's attack surface; price premiums against KEV density and remediation deadlines.

### 3. MSP Service Offerings
Productize KEV monitoring for clients: scheduled runs, vendor-filtered reports, CSV delivery to compliance portals.

### 4. GRC & Regulatory Compliance (BOD 22-01)
Track federal remediation deadlines automatically; evidence that exploited vulnerabilities were addressed within mandated windows.

### 5. AI Security Agent Automation (MCP Example)

Expose the KEV catalog as an **MCP tool** and let your AI agent triage in plain English:

```
You (in Claude/Cursor):  "Show all Fortinet CVEs added in the last 30 days that CISA flagged for ransomware use."

Agent calls: cisa-kev-vulnerabilities-mcp
  { "vendor": "Fortinet", "ransomwareOnly": true, "addedSince": "2026-11-07" }

Agent returns: 4 exploited CVEs with due dates, CWEs, and NVD links — ranked by deadline.
```

Wire it into n8n for a nightly pipeline: fetch KEV → match against your asset inventory → open Jira/ServiceNow tickets → post a Slack digest to the security channel.

---

## Input

### Example: Find all exploited Microsoft vulnerabilities added since a date

```json
{
  "vendor": "Microsoft",
  "addedSince": "2026-01-01",
  "ransomwareOnly": false,
  "maxResults": 100
}
```

### Example: Keyword search across products

```json
{
  "keyword": "firewall",
  "ransomwareOnly": true,
  "maxResults": 50
}
```

### Input parameters

| Field | Type | Description |
|---|---|---|
| `vendor` | string | Filter by vendor (e.g., `Microsoft`, `Cisco`, `Apple`, `Fortinet`) |
| `product` | string | Filter by specific product name |
| `cveIds` | string[] | Exact CVE IDs to look up |
| `keyword` | string | Free-text search across catalog fields |
| `ransomwareOnly` | boolean | Return only ransomware-designated entries |
| `addedSince` | string (date) | Only entries added on/after this date (ISO 8601) |
| `maxResults` | integer | Cap returned records |

---

## Output

Each run produces **flattened JSON** (one record per CVE) plus an optional **CSV** export:

```json
{
  "cveId": "CVE-2026-0609",
  "vendor": "Microsoft",
  "product": "Windows Server",
  "vulnerabilityName": "Microsoft Windows Server Remote Code Execution Vulnerability",
  "kevAddedDate": "2026-03-14",
  "dueDate": "2026-04-04",
  "requiredAction": "Apply updates per vendor instructions",
  "ransomwareUse": true,
  "cweIds": ["CWE-94"],
  "notes": "",
  "vulnerabilityName_url": "https://nvd.nist.gov/vuln/detail/CVE-2026-0609",
  "knownRansomwareCampaignUse": "Known"
}
```

- **JSON**: newline-delimited records, stable schema — ideal for pipelines and MCP tool responses
- **CSV**: spreadsheet/GRC-ready columns including due dates and required actions

---

## Pricing

**Pay-Per-Event** — you pay only for what you retrieve:

| Event | Price |
|---|---|
| Actor start | **$0.005** |
| Per CVE returned | **$0.004** |

**Example costs**

| Query result size | Total |
|---|---|
| 0 results | $0.005 |
| 10 CVEs | $0.045 |
| 100 CVEs | $0.405 |
| Full catalog (~1,500 CVEs) | ~$6.01 |

No subscriptions. No per-month fees. Export everything you fetch via API, CSV, or JSON.

---

## FAQ

**How often is the data updated?**
Every run pulls live data from the official CISA KEV catalog feed. Your results reflect the catalog at query time.

**Is this the official CISA source?**
Yes — this Actor queries the authoritative U.S. CISA Known Exploited Vulnerabilities catalog directly. It is an independent tool and not affiliated with or endorsed by CISA.

**Can my AI agent call this via MCP?**
Yes. Enable MCP mode in the Actor's settings and connect it to Claude, Cursor, or any MCP-compatible client. The catalog becomes a first-class tool your agent can query conversationally.

**What if I filter and get zero results?**
You pay nothing beyond the $0.005 start event. Failed or empty runs are not billed per result.

**Can I use results for commercial risk products?**
Yes — this Actor returns publicly available U.S. government data. Use it in internal tooling, client reporting, insurance models, and SaaS features.

**Do you support scheduled/automated runs?**
Yes — schedule recurring runs via the Apify Scheduler API or n8n/webhook integrations for continuous monitoring.

---

## Quick Start

1. **Open the Actor** on the Apify Store and click **Start**.
2. **(Optional) Set input filters** — vendor, keyword, date range, or ransomware flag.
3. **Run** — export results as JSON, CSV, or via API.
4. **Automate** — schedule via Apify, or connect through MCP for AI-agent workflows.

---

*Keywords: CISA KEV, known exploited vulnerabilities, vulnerability management API, CVE data, cyber threat intelligence, MCP server, AI security agent, SOC automation, DevSecOps, cyber insurance risk, BOD 22-01 compliance, vulnerability scanning data.*