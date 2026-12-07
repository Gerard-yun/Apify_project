# Apify Project — Automated AI & Data Actors

Monorepo for Apify Store + MCP Server Actors.

## Actors

| # | Folder | Actor Name | Data Source | Pricing |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `actor-01-clinical-trials` | **ClinicalTrials.gov Intelligence & MCP API** | NIH ClinicalTrials.gov v2 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/trial) |
| 2 | `actor-02-usaspending-contracts` | **USASpending Federal Contracts & Grants API (MCP)** | US Treasury USASpending.gov v2 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.005`/award) |
| 3 | `actor-03-federal-register` | **US Federal Register Regulations & Executive Orders API (MCP)** | US FederalRegister.gov v1 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/document) |
| 4 | `actor-04-openfda-recalls` | **US FDA Drug, Food & Device Recalls API (MCP)** | US FDA openFDA Enforcement API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/recall) |
| 5 | `actor-05-nih-reporter-grants` | **NIH RePORTER Biotech & Medical Grants API (MCP)** | US NIH RePORTER v2 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.005`/grant) |
| 6 | `actor-06-cisa-kev-vulns` | **CISA KEV Cyber Vulnerability Intelligence API (MCP)** | US CISA KEV Official Catalog (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/cve) |
| 7 | `actor-07-fdic-banks` | **FDIC US Bank Financials & Failures API (MCP)** | US FDIC BankFind Suite API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/bank) |
| 8 | `actor-08-nhtsa-recalls` | **NHTSA US Vehicle Recalls & Safety Complaints API (MCP)** | US NHTSA Official Safety API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/record) |
| 9 | `actor-09-gleif-lei` | **GLEIF Global Legal Entity & LEI KYC API (MCP)** | GLEIF Official Global LEI v1 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/entity) |
| 10 | `actor-10-openfda-drug-labels` | **US FDA Prescription Drug Labels & Safety Warnings API (MCP)** | US FDA openFDA Drug Labels SPL API (Official) | Pay-Per-Event (`$0.005`/start + `$0.005`/label) |

## Deploying on Apify Console
1. Go to **Apify Console → Actors → Create new → Link Git repository**.
2. Repository URL: `https://github.com/Gerard-yun/Apify_project`
3. Set **Folder path** to the Actor directory (e.g., `actor-01-clinical-trials`).
4. Click **Build**, test once, then enable **Pay-Per-Event** and **Publish**.
