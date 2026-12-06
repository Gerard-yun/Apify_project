# ClinicalTrials.gov Intelligence & MCP API

**Live clinical trial intelligence from NIH ClinicalTrials.gov — structured, filtered, and agent-ready.**

Turn raw trial data into clean, decision-ready intelligence. This Actor queries the official **NIH ClinicalTrials.gov v2 API**, applies powerful filters (condition, drug, sponsor, phase, status, sponsor class, recency), and returns **flattened JSON/CSV** enriched with primary endpoints, enrollment, and study countries — in seconds.

Built for two audiences at once:
- **Business teams** (biotech investors, pharma competitive intelligence, healthcare researchers) who need fast, reliable trial landscape scans.
- **AI agent developers** (Claude, Cursor, n8n, custom MCP clients) who want a production-ready MCP tool that speaks ClinicalTrials.gov natively.

**Pay only for what you get** — per-run base fee + a small charge per trial returned. No subscriptions. No surprises.

---

## Key Features

- **Official, live data** — powered by the NIH ClinicalTrials.gov **v2 API**, the authoritative source for 1.5M+ registered trials.
- **Deep filtering** — narrow by `condition`, `drug`/`intervention`, `sponsor`, `phase` (I–IV), `status` (recruiting, active, completed, terminated…), `sponsorClass` (pharma, academic, industry, other), and `updatedSince` for fresh-recency scans.
- **Flattened, agent-friendly output** — no nested API trees. One flat record per trial with the fields that matter: title, NCT ID, phase, status, **primary endpoints**, **enrollment**, **countries/locations**, sponsor, lead completion date.
- **JSON or CSV** — download as clean JSON for pipelines, or CSV for Excel/Sheets analysis.
- **MCP (Model Context Protocol) ready** — a ready-made MCP server endpoint so Claude, Cursor, n8n, and other MCP clients can call it as a first-class tool.
- **Fast, stateless runs** — each run is independent; ideal for scheduled jobs, dashboards, and LLM tool calls.
- **Transparency-first** — exact trial list, NCT IDs, and counts in every result; easy to audit and cite.
- **Pay-Per-Event pricing** — `.005` per run start + `.004` per trial returned. Cheap to explore, scales with output size.

---

## Use Cases

| Who | What they do |
|-----|-------------|
| **Biotech investors** | Scan recruiting Phase I/II trials in a therapeutic area to spot pipeline momentum, sponsor activity, and early competitive signals before public filings. |
| **Pharma competitive intelligence** | Track competitor trial starts, primary endpoints, enrollment scale, and geography; monitor `updatedSince` windows for weekly competitive digests. |
| **Healthcare researchers** | Quickly size eligible trial populations by condition + phase + country for systematic reviews, meta-analyses, or grant writing. |
| **AI agent developers (MCP)** | Wire ClinicalTrials.gov into Claude, Cursor, or n8n as a native tool — agents query live trials in natural language with structured results. |
| **Biotech BD / licensing** | Map which sponsors are active in a target indication and at what phase, to shortlist partnership or in-licensing opportunities. |
| **Clinical research associates** | Build candidate trial shortlists for site selection or investigator engagement with enrollment + location data in one export. |

### Example: AI Agent with MCP

An agent developer adds this Actor as an MCP tool. A user asks:

> "Find all recruiting Phase II trials for early Parkinson's disease started in the last 6 months with enrollment under 200."

The agent invokes the tool with:

```json
{
  "condition": "Parkinson Disease",
  "phase": "PHASE2",
  "status": "RECRUITING",
  "updatedSince": "2026-06-06",
  "maxEnrollment": 200,
  "outputFormat": "json"
}
```

…and receives a flat, structured JSON array of matching trials — NCT ID, title, primary endpoint, enrollment, countries — ready to reason over, cite, or tabulate. No scraping, no API key management, no nested payloads.

---

## Input (JSON)

```json
{
  "condition": "Alzheimer Disease",
  "drug": "donepezil",
  "sponsor": null,
  "phase": "PHASE3",
  "status": "RECRUITING",
  "sponsorClass": "INDUSTRY",
  "updatedSince": "2025-12-01",
  "outputFormat": "json",
  "maxTrials": 200
}
```

| Field | Type | Description |
|-------|------|-------------|
| `condition` | string | Condition/indication term (e.g., `Alzheimer Disease`, `Type 2 Diabetes`). |
| `drug` | string | Intervention or drug name (e.g., `donepezil`, `liraglutide`). |
| `sponsor` | string | Sponsor organization name or substring. |
| `phase` | string | `EARLY_PHASE1`, `PHASE1`–`PHASE4`, `NOT_APPLICABLE`, or comma-separated list. |
| `status` | string | `RECRUITING`, `ACTIVE_NOT_RECRUITING`, `COMPLETED`, `TERMINATED`, `SUSPENDED`, or list. |
| `sponsorClass` | string | `INDUSTRY`, `ACADEMIC`, `GOVERNMENT`, `OTHER`, or list. |
| `updatedSince` | string (YYYY-MM-DD) | Only trials updated/registered on or after this date. |
| `outputFormat` | string | `json` or `csv`. |
| `maxTrials` | int | Cap on trials returned (default: all matches, practical max applies). |

> All fields are optional. Omit a filter to leave that dimension open.

---

## Output (JSON)

```json
[
  {
    "nctId": "NCT05928413",
    "title": "A Phase 3 Study of Donepezil in Early Alzheimer Disease",
    "phase": "PHASE3",
    "status": "RECRUITING",
    "condition": "Alzheimer Disease",
    "primaryEndpoints": "ADAS-Cog total score change from baseline at 12 months",
    "enrollment": 1200,
    "countries": ["US", "DE", "ES"],
    "sponsor": "Example Pharma Inc",
    "leadCompletionDate": "2027-09-30",
    "primaryCompletionDate": "2027-03-31",
    "overallStatus": "RECRUITING",
    "lastUpdate": "2026-11-14"
  }
]
```

CSV output mirrors the same columns, one row per trial, ready for spreadsheets and BI tools.

---

## Pricing (Pay-Per-Event)

| Event | Price |
|-------|-------|
| Run start (base fee) | **$0.005** |
| Per trial returned | **$0.004** |

**Worked example:** a run that returns 150 trials = $0.005 + (150 × $0.004) = **$0.605**. A quick 10-trial scan ≈ **$0.045**.

- No monthly fee, no commitment, no minimum.
- Cost scales with output size — small explorations are pennies, deep pulls remain far below manual research cost.
- Ideal for scheduled competitive-intel jobs and high-volume agent tool calls.

---

## FAQ

**Is this data from the official NIH ClinicalTrials.gov source?**
Yes. This Actor queries the public NIH ClinicalTrials.gov v2 API and returns the same registered trial records, restructured into flattened, easy-to-use fields.

**Do I need an API key?**
No. The Actor handles all API plumbing. Just run it with your filters (or via MCP) and get results.

**What does "flattened" mean?**
ClinicalTrials.gov's native API returns deeply nested JSON. This Actor collapses each trial into a single flat record — NCT ID, phase, status, primary endpoints, enrollment, countries, sponsor — so you can use it directly in spreadsheets, dashboards, LLM prompts, or pipelines.

**Can I use it with Claude, Cursor, or n8n?**
Yes. The Actor ships an MCP endpoint. Expose it as a tool in any MCP client, and your agent can issue natural-language trial queries that resolve to structured results.

**Which phases and statuses can I filter by?**
Phases `EARLY_PHASE1` through `PHASE4` and `NOT_APPLICABLE`; statuses including `RECRUITING`, `ACTIVE_NOT_RECRUITING`, `COMPLETED`, `TERMINATED`, `SUSPENDED`, and `WITHDRAWN`. `sponsorClass` covers `INDUSTRY`, `ACADEMIC`, `GOVERNMENT`, and `OTHER`.

**How fresh is the data?**
As fresh as ClinicalTrials.gov itself. Use `updatedSince` to focus on recently added or updated trials for timely competitive monitoring.

**Do you provide CSV?**
Yes — set `outputFormat: "csv"` and download a spreadsheet-ready file with the same fields as JSON.

**Is there a trial count limit?**
You can set `maxTrials` to cap output. Pricing is per trial returned, so your cost is always predictable and proportional to what you receive.

**Do you guarantee accuracy?**
We return official NIH records as published. Always verify critical decisions against ClinicalTrials.gov, as sponsors update trial details over time.

**Is there a free or cheap way to test?**
Yes — run a small query (e.g., a specific NCT or a tight condition + phase filter). A 10-trial run costs roughly **$0.045**.

---

*ClinicalTrials.gov is a public database maintained by the U.S. National Library of Medicine (NIH). This Actor is an independent service and is not endorsed by NIH. Data is provided "as is" from the source API.*
