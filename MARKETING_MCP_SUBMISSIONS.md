# External Traffic & MCP Directory Submission Kit (Flagship & Top-Viewed Actors)

Apify Store 내부 검색만 기다리지 않고, **무료 외부 AI/MCP 디렉토리 및 커뮤니티**에서 글로벌 유료 유저(미국·싱가포르·유럽 AI 개발자/에이전트 빌더)를 바로 끌어오는 복붙용 패키지입니다.

---

## 1. 무료 MCP 디렉토리 제출 목록 (1회 등록 → 영구 자연 유입)

1. **Glama.ai MCP Directory**: https://glama.ai/mcp/servers (Submit Server)
2. **PulseMCP**: https://www.pulsemcp.com/servers (Submit)
3. **MCP.so**: https://mcp.so/submit
4. **Smithery.ai**: https://smithery.ai
5. **Awesome MCP Servers (GitHub PR)**: https://github.com/punkpeye/awesome-mcp-servers

### 제출용 공통 MCP 연결 정보
- **MCP Endpoint**: `https://mcp.apify.com` (Apify 공식 MCP 서버에서 아래 슬러그 자동 검색·호출 가능)
- **GitHub Source**: `https://github.com/Gerard-yun/Apify_project`

### Claude Desktop / Cursor 60초 연동 JSON 스니펫 (복붙용)
```json
{
  "mcpServers": {
    "apify-gerard-yun": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--actors",
        "gerard_yun/b2b-website-lead-enricher-mcp,gerard_yun/shopify-store-products-spy-mcp,gerard_yun/web-to-markdown-rag-mcp,gerard_yun/website-seo-audit-crawler-mcp,gerard_yun/clinical-trials-intelligence-mcp,gerard_yun/usaspending-federal-contracts-mcp"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

---

## 2. 고단가 간판 4종 영문 소개 카피 (#16–#19)

### ① B2B Company Website Lead & Tech Stack Enricher (MCP)
- **URL**: `https://apify.com/gerard_yun/b2b-website-lead-enricher-mcp`
- **One-liner**: Turn any list of company domains into sales-ready B2B leads — emails, phones, LinkedIn/socials, 25+ tech stack signals, pricing pages, and ATS hiring boards (Greenhouse/Lever/Ashby) for `$15 / 1,000 domains`.
- **Tags**: `b2b-leads`, `enrichment`, `tech-stack`, `ai-sdr`, `mcp`, `clay-alternative`

### ② Shopify Store Spy — Products, Bestsellers, Prices & Apps (MCP)
- **URL**: `https://apify.com/gerard_yun/shopify-store-products-spy-mcp`
- **One-liner**: Scrape any Shopify store's best-selling product rankings, prices, discount %, stock status, SKUs, and 18+ installed Shopify apps (Klaviyo, Yotpo, Recharge, Judge.me) via Residential Proxy for `$5 / 1,000 products`.
- **Tags**: `shopify`, `ecommerce`, `dropshipping`, `bestsellers`, `mcp`, `competitor-research`

### ③ LLM-Ready Web to Clean Markdown & RAG Crawler (MCP)
- **URL**: `https://apify.com/gerard_yun/web-to-markdown-rag-mcp`
- **One-liner**: Convert any website or docs hub into clean, boilerplate-free ATX Markdown with headings, metadata, and token estimates for RAG pipelines and AI agents — `$5 / 1,000 pages`, zero monthly subscription.
- **Tags**: `markdown`, `rag`, `llm`, `firecrawl-alternative`, `mcp`, `web-crawler`

### ④ Website SEO, Schema.org & Technical Audit Crawler (MCP)
- **URL**: `https://apify.com/gerard_yun/website-seo-audit-crawler-mcp`
- **One-liner**: Automated multi-page technical SEO auditor returning 0–100 SEO scores, meta/H1 checks, JSON-LD Schema.org types, missing image alt tags, and prioritized issues — `$10 / 1,000 pages`.
- **Tags**: `seo`, `technical-seo`, `schema-org`, `site-audit`, `mcp`, `agency-tools`

---

## 3. 실트래픽 조회수 상위 4종 영문 카피 (2026-12-18 Acquisition 기준)

### ⑤ ClinicalTrials.gov Intelligence & MCP API (조회수 1위)
- **URL**: `https://apify.com/gerard_yun/clinical-trials-intelligence-mcp`
- **One-liner**: Query NIH ClinicalTrials.gov v2 for phase, sponsor, condition, intervention, enrollment, and status in clean flat JSON for biotech analysts and AI research agents (`$4 / 1,000 trials`).

### ⑥ USASpending Federal Contracts & Grants API (MCP) (조회수 2위)
- **URL**: `https://apify.com/gerard_yun/usaspending-federal-contracts-mcp`
- **One-liner**: Extract US federal contracts, NAICS codes, awarding agencies, and prime recipients from USASpending.gov v2 for GovCon sales intelligence and MCP agents (`$5 / 1,000 awards`).

### ⑦ NIH RePORTER Biotech & Medical Grants API (MCP) (조회수 3위)
- **URL**: `https://apify.com/gerard_yun/nih-reporter-grants-mcp`
- **One-liner**: Find newly funded NIH biotech & medical research grants, PI names, organizations, and award amounts for life-science sales & pharma BD teams (`$5 / 1,000 grants`).

### ⑧ CISA KEV Cyber Vulnerability Intelligence API (MCP) (조회수 4위)
- **URL**: `https://apify.com/gerard_yun/cisa-kev-vulnerabilities-mcp`
- **One-liner**: Pull CISA Known Exploited Vulnerabilities (KEV) with CVE IDs, ransomware campaign flags, and remediation due dates for SecOps & security AI agents (`$4 / 1,000 CVEs`).
