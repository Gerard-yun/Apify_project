# NHTSA US Vehicle Recalls & Safety Complaints API (MCP)

> **Know every recall risk before you buy, sell, underwrite, or invest.**
> Query the official US NHTSA database for **recalls** and **safety complaints** across any vehicle — instantly via API or MCP for Claude, Cursor, and n8n.

[![Apify Store](https://img.shields.io/badge/Apify-Actor-9146FF?logo=apify)](https://apify.com)
[![MCP Ready](https://img.shields.io/badge/MCP-Ready-success)]()
[![Pay-Per-Event](https://img.shields.io/badge/Pricing-Pay--Per--Event-blue)]()

**Stop relying on stale spreadsheets.** This Actor pulls **live official NHTSA data** — recalls, complaints, campaign IDs, fire/crash counts, park-outside warnings, and OTA flags — in flattened JSON or CSV, ready for underwriting models, inventory pipelines, and AI agents.

---

## 🚀 Key Features

- **✅ Official Live NHTSA Data** — Pulls directly from the US government NHTSA vPIC / recalls API. No stale caches.
- **🔍 Multi-Year Vehicle Scanning** — Scan by make, model, and model years (e.g., `Ford F-150, 2018–2024`) in a single run.
- **🎛 Flexible Mode** — Choose `recalls`, `complaints`, or `both` per run.
- **🧩 Component Keyword Filtering** — Filter by component (e.g., `airbag`, `brakes`, `battery`, `fuel pump`, `software`) to isolate systemic failure patterns.
- **📦 Flattened JSON & CSV Output** — Clean, schema-stable records with NHTSA campaign IDs, consequences, remedies, park-outside/OTA flags, and crash/fire counts.
- **🤖 MCP Server Mode** — Expose as an MCP tool for Claude, Cursor, n8n, and any MCP-compatible agent framework.
- **💸 Pay-Per-Event Pricing** — $0.005 per start + $0.004 per record. Pay only for what you query.

---

## 🎯 Use Cases

| Industry | Who It's For | Value |
|---|---|---|
| **Auto Dealers & Used-Car Marketplaces** | Inventory managers, listing platforms | Flag open recalls before purchase; automate VIN checks for listings |
| **Fleet Managers** | Logistics, delivery, rental fleets | Monitor recall exposure across fleet; schedule remediation proactively |
| **Insurance & Warranty Underwriters** | Auto insurance, extended warranty companies | Price risk with real complaint frequency, fire/crash counts, and campaign severity |
| **Automotive Equity Analysts** | Investors tracking Tesla, Ford, Toyota, Hyundai | Quantify recall risk, OTA dependency, and complaint velocity per OEM |
| **AI Agent Developers** | Builders using Claude, Cursor, n8n | One MCP call gives agents real-time vehicle safety context |

---

## 🔌 MCP Example

Connect this Actor to **Claude**, **Cursor**, or **n8n** as an MCP tool:

```json
{
  "mcpServers": {
    "nhtsa-recalls": {
      "command": "npx",
      "args": ["-y", "@apify/nhtsa-vehicle-recalls-mcp"]
    }
  }
}
```

Then ask your agent:

> *"Check all recalls and complaints for Hyundai Ioniq 5, model years 2023–2025, filter by battery."*

The agent calls the MCP tool and returns structured results — no manual API key handling.

---

## 📥 Input

```json
{
  "make": "Tesla",
  "model": "Model 3",
  "modelYears": "2021-2024",
  "mode": "both",
  "componentKeyword": "battery"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `make` | string | ✅ | Vehicle manufacturer (e.g., `Ford`, `Toyota`) |
| `model` | string | ✅ | Vehicle model (e.g., `F-150`, `Camry`) |
| `modelYears` | string | ❌ | Comma-separated or range (e.g., `2020-2024`) |
| `mode` | string | ❌ | `recalls`, `complaints`, or `both` (default: `both`) |
| `componentKeyword` | string | ❌ | Filter by component (e.g., `airbag`, `brakes`, `software`) |
| `outputFormat` | string | ❌ | `json` or `csv` (default: `json`) |

---

## 📤 Output

```json
{
  "nhtsa_campaign_id": "23V123000",
  "make": "Tesla",
  "model": "Model 3",
  "model_year": "2023",
  "recall_date": "2023-05-15",
  "component": "Battery",
  "summary": "High-voltage battery connector may overheat...",
  "consequence": "Fire risk, property damage",
  "remedy": "OTA software update or physical inspection",
  "park_outside_warning": true,
  "ota_flag": true,
  "crash_count": 12,
  "fire_count": 3,
  "complaint_count": 87
}
```

CSV output uses the same flattened schema — one row per record.

---

## 💰 Pricing

| Event | Cost |
|---|---|
| Actor start | $0.005 |
| Per record | $0.004 |

**Pay-Per-Event** — no monthly subscription. Query 100 records? That's $0.405. Query 10,000? That's $40.05. Scale without commitment.

---

## ❓ FAQ

**Q: Is this official NHTSA data?**
A: Yes. We query the official US NHTSA vPIC and recalls database in real time.

**Q: Can I scan multiple model years at once?**
A: Yes. Use `modelYears: "2020-2024"` or comma-separated values like `"2021,2022,2023"`.

**Q: How often is data updated?**
A: NHTSA updates their database regularly. Our Actor pulls live — no caching layer.

**Q: Can I use this with Claude or Cursor via MCP?**
A: Yes. Enable MCP mode in the Actor settings and connect via your MCP client config.

**Q: What's the max records per run?**
A: No hard limit, but we recommend batching large scans (e.g., one make/model per run) for reliability.

---

## 🏷 Tags

`NHTSA` `vehicle recalls` `safety complaints` `auto dealer` `fleet management` `insurance underwriting` `MCP` `Claude` `Cursor` `n8n` `used car` `Tesla` `Ford` `Toyota` `Hyundai` `recall risk` `OTA` `AI agent`

---

## 📬 Support

Found a bug or need a custom field? [Open an issue](https://github.com) or contact us via Apify.

---

*Built by developers who care about vehicle safety data. Last updated: December 2026.*