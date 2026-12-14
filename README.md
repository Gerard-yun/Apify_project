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
| 11 | `actor-11-us-treasury-fiscal` | **US Treasury Interest Rates, Debt & Auctions API (MCP)** | US Treasury Fiscal Data v2 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/record) |
| 12 | `actor-12-worldbank-macro` | **World Bank Global Macro Indicators API (MCP)** | World Bank Open Data v2 API (Official) | Pay-Per-Event (`$0.005`/start + `$0.003`/observation) |
| 13 | `actor-13-noaa-weather-alerts` | **NOAA US Severe Weather & Disaster Alerts API (MCP)** | US NOAA / NWS Active Alerts API (Official) | Pay-Per-Event (`$0.005`/start + `$0.003`/alert) |
| 14 | `actor-14-openfda-device-events` | **US FDA MAUDE Medical Device Adverse Events API (MCP)** | US FDA openFDA MAUDE Device Events (Official) | Pay-Per-Event (`$0.005`/start + `$0.004`/event) |
| 15 | `actor-15-osv-vulnerabilities` | **OSV.dev Open-Source Package Vulnerability Scanner API (MCP)** | Google OSV.dev Official API (Official) | Pay-Per-Event (`$0.005`/start + `$0.003`/vuln) |
| 16 | `actor-16-b2b-lead-enricher` | **B2B Company Website Lead & Tech Stack Enricher (MCP)** | Crawlee + Apify Proxy Multi-Page Crawler | Pay-Per-Event (`$0.01`/start + `$0.015`/domain) |
| 17 | `actor-17-shopify-store-spy` | **Shopify Store Spy — Products, Bestsellers, Prices & Apps (MCP)** | Shopify JSON + Apify Proxy + App Detector | Pay-Per-Event (`$0.01`/start + `$0.005`/product) |
| 18 | `actor-18-web-to-markdown-mcp` | **LLM-Ready Web to Clean Markdown & RAG Crawler (MCP)** | Crawlee + Turndown + Apify Proxy | Pay-Per-Event (`$0.005`/start + `$0.005`/page) |
| 19 | `actor-19-seo-site-audit-mcp` | **Website SEO, Schema.org & Technical Audit Crawler (MCP)** | Crawlee + Apify Proxy SEO Auditor | Pay-Per-Event (`$0.01`/start + `$0.01`/page) |
| 20 | `actor-20-sitemap-url-extractor` | **Sitemap, Robots.txt & Full Website URL Extractor (MCP)** | Recursive Sitemap/Robots XML + Proxy | Pay-Per-Event (`$0.005`/start + `$0.003`/url) |
| 21 | `actor-21-email-mx-verifier` | **Bulk B2B Email & Domain MX/SPF/DMARC Verifier (MCP)** | Live DNS MX/SPF/DMARC + Provider Detector | Pay-Per-Event (`$0.01`/start + `$0.008`/email) |
| 22 | `actor-22-ecommerce-schema-scraper` | **Universal E-Commerce Product, Price & Stock Scraper (MCP)** | Schema.org Product + OpenGraph + Proxy | Pay-Per-Event (`$0.01`/start + `$0.01`/product) |
| 23 | `actor-23-broken-link-checker` | **Website Broken Link (404) & Redirect Chain Checker (MCP)** | Crawlee + Parallel HTTP Status Checker | Pay-Per-Event (`$0.01`/start + `$0.006`/link) |
| 24 | `actor-24-rss-news-aggregator` | **Multi-Source RSS, Atom & News Feed Aggregator API (MCP)** | Universal RSS/Atom Parser + Filter | Pay-Per-Event (`$0.005`/start + `$0.003`/article) |
| 25 | `actor-25-ssl-domain-dns-intel` | **Domain DNS, SSL Certificate & Security Headers Auditor (MCP)** | Live TLS/DNS/Security Headers Auditor | Pay-Per-Event (`$0.01`/start + `$0.01`/domain) |
| 26 | `actor-26-github-repo-intel` | **GitHub Repository, Stars, Releases & Tech Signals API (MCP)** | GitHub Official Public REST API | Pay-Per-Event (`$0.005`/start + `$0.005`/repo) |
| 27 | `actor-27-npm-pypi-package-intel` | **npm & PyPI Package Downloads, Dependencies & Health API (MCP)** | npm & PyPI Official Registry APIs | Pay-Per-Event (`$0.005`/start + `$0.005`/package) |
| 28 | `actor-28-og-social-preview` | **Bulk OpenGraph, Twitter Card & Social Preview Extractor (MCP)** | Crawlee + Apify Proxy Meta Extractor | Pay-Per-Event (`$0.005`/start + `$0.004`/url) |
| 29 | `actor-29-hackernews-trends` | **Hacker News Top Stories, Show HN & Tech Trends API (MCP)** | HN Official Algolia Search API | Pay-Per-Event (`$0.005`/start + `$0.003`/story) |
| 30 | `actor-30-arxiv-ai-papers` | **arXiv AI, CS & Science Research Papers API (MCP)** | arXiv Official Atom API | Pay-Per-Event (`$0.005`/start + `$0.004`/paper) |
| 31 | `actor-31-wikipedia-rag-extractor` | **Wikipedia Structured Article, Summary & RAG Extractor (MCP)** | Wikimedia Official REST API | Pay-Per-Event (`$0.005`/start + `$0.003`/page) |
| 32 | `actor-32-ecb-fx-rates-api` | **Global FX Exchange Rates & Historical Currencies API (MCP)** | ECB / Frankfurter Official FX API | Pay-Per-Event (`$0.005`/start + `$0.003`/rate) |
| 33 | `actor-33-whois-rdap-domain-intel` | **Domain RDAP / WHOIS Registrar & Expiry Intelligence (MCP)** | Official IANA / RDAP Protocol | Pay-Per-Event (`$0.01`/start + `$0.008`/domain) |
| 34 | `actor-34-huggingface-models-intel` | **Hugging Face Models & Datasets Intelligence API (MCP)** | Hugging Face Official Hub API | Pay-Per-Event (`$0.005`/start + `$0.005`/item) |

## Deploying on Apify Console
1. Go to **Apify Console → Actors → Create new → Link Git repository**.
2. Repository URL: `https://github.com/Gerard-yun/Apify_project`
3. Set **Folder path** to the Actor directory (e.g., `actor-01-clinical-trials`).
4. Click **Build**, test once, then enable **Pay-Per-Event** and **Publish**.
