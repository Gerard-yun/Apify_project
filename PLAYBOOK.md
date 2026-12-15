# Apify + Local AI (OpenClaw) 자동 수익화 마스터 플레이북

> **목표**: 영업·마케팅·서버 유지비 없이, 글로벌 마켓플레이스(**Apify Store + Apify MCP Server**)에 고의도 B2B·금융·바이오·규제 데이터 Actor를 대량 배포해 **24시간 자동 달러 수익(순수익 80% 정산)**을 창출한다.

---

## 1. 수익화 모델 핵심 구조

- **판매·실행·정산**: 100% **Apify 클라우드**에서 자동 처리 (**내 PC를 꺼놔도 24시간 365일 동작**).
- **수익 배분**: Pay-Per-Event (PPE) 건당 과금 매출의 **80%를 매월 자동 정산** (Apify 20%).
- **로컬 PC (RTX Spark 128GB + Ollama `qwen3.8:27b` / `gpt-oss:120b` + OpenClaw)의 역할**:
  - 상시 서버가 아니라 **“무료 AI 제조 공장”**.
  - API 토큰 비용 0원으로 신규 Actor 기획, 영문 SEO `README.md` 작성, 유지보수·업그레이드를 자동화.
- **타겟 선정 3원칙 (유지보수 0% 전략)**:
  1. **무인증 공식 정부·국제기관 JSON REST API** 우선 (웹 HTML 스크래핑 대비 차단·깨짐 리스크 거의 0%).
  2. **Apify Store 경쟁자 0~1개 빈집**만 선별 (`site:apify.com/store "..."` 사전 검증).
  3. **고단가 B2B/금융/바이오/보안/KYC 수요** + **AI 에이전트(MCP) 호출 최적화** 평탄화 JSON/CSV 제공.

---

## 2. 현재 포트폴리오 현황 (총 34개 제작 · 29개 Published & Active · 5개 Private Ready · Creator Plan · 본인인증/정산 완료)

- **GitHub 모노레포**: `https://github.com/Gerard-yun/Apify_project` (Public, branch: `main`)
- **로컬 작업 경로**: `C:\Users\vsran\.gemini\antigravity\scratch\apify-money-factory`
- **Apify 계정**: `gerard_yun` (`https://console.apify.com/actors/development`)

| # | 폴더명 | Actor 이름 / 슬러그 | 공식 데이터 소스 | PPE 과금 | 상태 & 링크 |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | `actor-01-clinical-trials` | `gerard_yun/clinical-trials-intelligence-mcp` | NIH ClinicalTrials.gov v2 | `$0.005` + `$0.004`/건 | **Published** · [Store](https://apify.com/gerard_yun/clinical-trials-intelligence-mcp) |
| **2** | `actor-02-usaspending-contracts` | `gerard_yun/usaspending-federal-contracts-mcp` | US Treasury USASpending v2 | `$0.005` + `$0.005`/건 | **Published** · [Store](https://apify.com/gerard_yun/usaspending-federal-contracts-mcp) |
| **3** | `actor-03-federal-register` | `gerard_yun/federal-register-regulatory-mcp` | US FederalRegister.gov v1 | `$0.005` + `$0.004`/건 | **Published** · [Store](https://apify.com/gerard_yun/federal-register-regulatory-mcp) |
| **4** | `actor-04-openfda-recalls` | `gerard_yun/openfda-recalls-enforcement-mcp` | US FDA openFDA Enforcement | `$0.005` + `$0.004`/건 | **Published** · [Store](https://apify.com/gerard_yun/openfda-recalls-enforcement-mcp) |
| **5** | `actor-05-nih-reporter-grants` | `gerard_yun/nih-reporter-grants-mcp` | US NIH RePORTER v2 | `$0.005` + `$0.005`/건 | **Published** · [Store](https://apify.com/gerard_yun/nih-reporter-grants-mcp) |
| **6** | `actor-06-cisa-kev-vulns` | `gerard_yun/cisa-kev-vulnerabilities-mcp` | US CISA KEV Official Feed | `$0.005` + `$0.004`/건 | **Published** · [Store](https://apify.com/gerard_yun/cisa-kev-vulnerabilities-mcp) |
| **7** | `actor-07-fdic-banks` | `gerard_yun/fdic-us-banks-financials-mcp` | US FDIC BankFind Suite | `$0.005` + `$0.004`/건 | **Listed** · [Store](https://apify.com/gerard_yun/fdic-us-banks-financials-mcp) |
| **8** | `actor-08-nhtsa-recalls` | `gerard_yun/nhtsa-vehicle-recalls-mcp` | US NHTSA Recalls & Complaints | `$0.005` + `$0.004`/건 | **Listed** · [Store](https://apify.com/gerard_yun/nhtsa-vehicle-recalls-mcp) |
| **9** | `actor-09-gleif-lei` | `gerard_yun/gleif-global-lei-kyc-mcp` | GLEIF Global LEI v1 | `$0.005` + `$0.004`/건 | **Listed** · [Store](https://apify.com/gerard_yun/gleif-global-lei-kyc-mcp) |
| **10** | `actor-10-openfda-drug-labels` | `gerard_yun/openfda-drug-labels-mcp` | US FDA openFDA Drug Labels | `$0.005` + `$0.005`/건 | **Listed** · [Store](https://apify.com/gerard_yun/openfda-drug-labels-mcp) |
| **11** | `actor-11-us-treasury-fiscal` | `gerard_yun/us-treasury-fiscal-data-mcp` | US Treasury Fiscal Data v2 | `$0.005` + `$0.004`/건 | **Published** · [Store](https://apify.com/gerard_yun/us-treasury-fiscal-data-mcp) |
| **12** | `actor-12-worldbank-macro` | `gerard_yun/worldbank-macro-indicators-mcp` | World Bank Open Data v2 | `$0.005` + `$0.003`/건 | **Published** · [Store](https://apify.com/gerard_yun/worldbank-macro-indicators-mcp) |
| **13** | `actor-13-noaa-weather-alerts` | `gerard_yun/noaa-us-weather-alerts-mcp` | US NOAA / NWS Alerts | `$0.005` + `$0.003`/건 | **Published** · [Store](https://apify.com/gerard_yun/noaa-us-weather-alerts-mcp) |
| **14** | `actor-14-openfda-device-events` | `gerard_yun/openfda-device-maude-mcp` | US FDA openFDA MAUDE | `$0.005` + `$0.004`/건 | **Published** · [Store](https://apify.com/gerard_yun/openfda-device-maude-mcp) |
| **15** | `actor-15-osv-vulnerabilities` | `gerard_yun/osv-package-vulnerabilities-mcp` | Google OSV.dev API | `$0.005` + `$0.003`/건 | **Published** · [Store](https://apify.com/gerard_yun/osv-package-vulnerabilities-mcp) |
| **16** | `actor-16-b2b-lead-enricher` | `gerard_yun/b2b-website-lead-enricher-mcp` | Crawlee + Apify Proxy (B2B Lead Gen) | `$0.01` + `$0.015`/도메인 | **Published** · [Store](https://apify.com/gerard_yun/b2b-website-lead-enricher-mcp) |
| **17** | `actor-17-shopify-store-spy` | `gerard_yun/shopify-store-products-spy-mcp` | Shopify JSON + Residential Proxy (E-commerce) | `$0.01` + `$0.005`/상품 | **Published** · [Store](https://apify.com/gerard_yun/shopify-store-products-spy-mcp) |
| **18** | `actor-18-web-to-markdown-mcp` | `gerard_yun/web-to-markdown-rag-mcp` | Crawlee + Turndown + Apify Proxy (AI/RAG) | `$0.005` + `$0.005`/페이지 | **Published** · [Store](https://apify.com/gerard_yun/web-to-markdown-rag-mcp) |
| **19** | `actor-19-seo-site-audit-mcp` | `gerard_yun/website-seo-audit-crawler-mcp` | Crawlee + Apify Proxy (SEO Agency Audit) | `$0.01` + `$0.01`/페이지 | **Published** · [Store](https://apify.com/gerard_yun/website-seo-audit-crawler-mcp) |
| **20** | `actor-20-sitemap-url-extractor` | `gerard_yun/sitemap-rss-url-extractor-mcp` | Recursive Sitemap/Robots XML + Proxy | `$0.005` + `$0.003`/URL | **Published** · [Store](https://apify.com/gerard_yun/sitemap-rss-url-extractor-mcp) |
| **21** | `actor-21-email-mx-verifier` | `gerard_yun/bulk-email-domain-verifier-mcp` | Live DNS MX/SPF/DMARC (B2B Cold Email) | `$0.01` + `$0.008`/이메일 | **Published** · [Store](https://apify.com/gerard_yun/bulk-email-domain-verifier-mcp) |
| **22** | `actor-22-ecommerce-schema-scraper` | `gerard_yun/ecommerce-price-stock-monitor-mcp` | Universal Schema.org Product + Proxy | `$0.01` + `$0.01`/상품 | **Published** · [Store](https://apify.com/gerard_yun/ecommerce-price-stock-monitor-mcp) |
| **23** | `actor-23-broken-link-checker` | `gerard_yun/website-broken-link-redirect-checker-mcp` | Parallel 404 & Redirect Auditor + Proxy | `$0.01` + `$0.006`/링크 | **Published** · [Store](https://apify.com/gerard_yun/website-broken-link-redirect-checker-mcp) |
| **24** | `actor-24-rss-news-aggregator` | `gerard_yun/rss-atom-news-feed-aggregator-mcp` | Multi-Source RSS/Atom News Aggregator | `$0.005` + `$0.003`/기사 | **Published** · [Store](https://apify.com/gerard_yun/rss-atom-news-feed-aggregator-mcp) |
| **25** | `actor-25-ssl-domain-dns-intel` | `gerard_yun/domain-ssl-dns-security-intel-mcp` | Live TLS/DNS/Security Headers Auditor | `$0.01` + `$0.01`/도메인 | **Published** · [Store](https://apify.com/gerard_yun/domain-ssl-dns-security-intel-mcp) |
| **26** | `actor-26-github-repo-intel` | `gerard_yun/github-repo-developer-leads-mcp` | GitHub Official REST API | `$0.005` + `$0.005`/레포 | **Published** · [Store](https://apify.com/gerard_yun/github-repo-developer-leads-mcp) |
| **27** | `actor-27-npm-pypi-package-intel` | `gerard_yun/npm-pypi-package-stats-mcp` | npm & PyPI Official Registry APIs | `$0.005` + `$0.005`/패키지 | **Published** · [Store](https://apify.com/gerard_yun/npm-pypi-package-stats-mcp) |
| **28** | `actor-28-og-social-preview` | `gerard_yun/og-social-preview-card-extractor-mcp` | Crawlee + Proxy Social Preview | `$0.005` + `$0.004`/URL | **Published** · [Store](https://apify.com/gerard_yun/og-social-preview-card-extractor-mcp) |
| **29** | `actor-29-hackernews-trends` | `gerard_yun/hackernews-tech-trends-sentiment-mcp` | HN Official Algolia API | `$0.005` + `$0.003`/스토리 | **Published** · [Store](https://apify.com/gerard_yun/hackernews-tech-trends-sentiment-mcp) |
| **30** | `actor-30-arxiv-ai-papers` | `gerard_yun/arxiv-research-papers-api-mcp` | arXiv Official Atom API | `$0.005` + `$0.004`/논문 | **Private Ready** · [Publication](https://console.apify.com/actors/zRoAR7EoIXksojLG6/publication) |
| **31** | `actor-31-wikipedia-rag-extractor` | `gerard_yun/wikipedia-structured-rag-mcp` | Wikimedia Official REST API | `$0.005` + `$0.003`/문서 | **Private Ready** · [Publication](https://console.apify.com/actors/urHSnxc40wVDppaEe/publication) |
| **32** | `actor-32-ecb-fx-rates-api` | `gerard_yun/global-fx-exchange-rates-api-mcp` | ECB / Frankfurter Official FX API | `$0.005` + `$0.003`/환율 | **Private Ready** · [Publication](https://console.apify.com/actors/zPFHwTWzzu2Ewlum1/publication) |
| **33** | `actor-33-whois-rdap-domain-intel` | `gerard_yun/domain-rdap-whois-registrar-mcp` | Official IANA / RDAP Protocol | `$0.01` + `$0.008`/도메인 | **Private Ready** · [Publication](https://console.apify.com/actors/1tI1NyZb4N0G4hH6H/publication) |
| **34** | `actor-34-huggingface-models-intel` | `gerard_yun/huggingface-models-datasets-mcp` | Hugging Face Official Hub API | `$0.005` + `$0.005`/항목 | **Private Ready** · [Publication](https://console.apify.com/actors/oeSpQ3DGIGExJst5M/publication) |

---

## 3. 즉시 처리할 1회성 필수 과제 (Unlock)

- **Apify 본인인증 (Identity Verification)**:
  - 위치: [Apify Payouts](https://console.apify.com/actors/insights/payouts) 또는 [6호 Publication 페이지](https://console.apify.com/actors/UQaSYmf30gbem76Tr/publication) → **Verify identity**
  - 이유: ① **수익 정산(PayPal/계좌 출금) 활성화 필수 조건**, ② **10번째 이상 공개 Actor 출시 해제** (미인증 시 최대 9개 제한).
  - 완료 직후: 대기 중인 **6호(`cisa-kev-vulnerabilities-mcp`)** 즉시 **Publish Actor** 클릭!

---

## 4. 표준 생산 파이프라인 (SOP — 1개당 약 10~15분)

새 Actor를 추가할 때는 아래 6단계를 그대로 반복한다.

1. **빈집 & 라이브 API 검증**:
   - `site:apify.com/store "<키워드>"`로 경쟁자 0~1개 확인.
   - PowerShell `Invoke-RestMethod`로 공식 API 엔드포인트 200 OK 및 실제 JSON 필드 검증 (WAF/봇차단 있으면 즉시 폐기).
2. **표준 파일 8종 생성** (`actor-NN-<slug>/`):
   - `package.json`, `Dockerfile` (`FROM apify/actor-node:22`)
   - `.actor/actor.json` (`input` + **`output`** 모두 필수 참조!)
   - `.actor/input_schema.json`, `.actor/output_schema.json`, `.actor/pay_per_event.json`
   - `src/<source>.js`, `src/main.js` (`Actor.charge({ eventName: 'actor-start' })` + per-record charge)
3. **OpenClaw 영문 SEO `README.md` 자동 생성**:
   - 실행 명령 (MSIX 권한 이슈 때문에 `--message-file` 대신 `--message` 직접 전달, 결과는 `C:\Users\X9-M9\.openclaw\workspace\`에 저장됨):
     ```powershell
     openclaw agent --agent main --session-key agent:main:apify-readme-NN --message "... save it to README_<name>.md in your workspace." --timeout 240
     ```
   - 생성된 파일을 `actor-NN-<slug>/README.md`로 복사.
4. **GitHub 자동 커밋 & 푸시**:
   - 루트 `README.md` 테이블 갱신 → `git add` → `git commit` → `git push origin main` (GCM 인증 저장 완료).
5. **Apify Console 배포**:
   - 새 Actor 생성 → Source: `Git repository` (`https://github.com/Gerard-yun/Apify_project`, Branch `main`, Folder `actor-NN-<slug>`) → **Build** (`0.0.1` 성공 확인).
   - **Settings**: Unique name(슬러그) 및 Title 설정.
   - **Input → Start**: `maxResults: 5`로 1회 테스트 실행, Output 데이터셋 검증.
6. **수익화 & 출시**:
   - **Publication → Monetization → Pay per event (PPE)** (`User pays platform usage costs: No`, `actor-start` `$0.005` + primary event `$4~$5 / 1,000`).
   - 체크리스트 5개(Display info, Monetization Active, Input schema, Output schema, Permissions) 모두 ✓ 확인 후 **Publish Actor**.

### 실전 트러블슈팅 메모
- **일일 퍼블리시 한도**: Apify는 **24시간 롤링 기준 하루 최대 5개** 퍼블리시 제한(`HTTP 429 daily-publication-limit-exceeded`). 하루 5개씩 꾸준히 올리는 페이스가 최적.
- **Output schema 누락 금지**: `.actor/output_schema.json`과 `.actor/actor.json`의 `"output"` 필드가 없으면 Publish 버튼이 비활성화됨.
- **Connect Git 모달 버그 회피**: 빈 Actor를 먼저 만든 뒤 Source 탭에서 `Git repository`로 연결하면 이름 validation 400 에러를 피할 수 있음.

---

## 5. 다음 11~20호 빈집 후보 백로그 (무인증 공식 API)

본인인증 완료 후 포트폴리오를 15~20개로 확장할 차기 후보군 (착수 전 Apify Store 경쟁 & 라이브 API 5초 검증 필수):

| 우선순위 | 후보 도메인 | 공식 무인증 API / 데이터 | 핵심 구매자 |
| :---: | :--- | :--- | :--- |
| **11호** | **US SEC/CFTC 말고 → US Treasury Fiscal Data (미국 국채·부채·금리·재정)** | `api.fiscaldata.treasury.gov` | 매크로 퀀트·채권 투자자·금융 AI 에이전트 |
| **12호** | **World Bank Global Macro Indicators (전 세계 200국 GDP·물가·무역)** | `api.worldbank.org/v2` | 리서치 애널리스트·컨설팅·AI RAG |
| **13호** | **US NOAA / NWS Active Severe Weather & Disaster Alerts** | `api.weather.gov/alerts/active` | 물류·공급망·보험·에너지 트레이딩 |
| **14호** | **OpenFDA Medical Device Adverse Events (MAUDE)** | `api.fda.gov/device/event.json` | 의료기기 QA·헬스케어 투자자 (1·4·10호 시너지) |
| **15호** | **OpenFDA Drug Shortages & NDC Directory** | `api.fda.gov/drug/ndc.json` | 병원/약국 공급망·제약사 |
| **16호** | **US OSHA / BLS Labor & CPI/PPI Inflation Data** | `api.bls.gov/publicAPI/v2` | 매크로 투자자·HR/임금 벤치마킹 |
| **17호** | **OSV.dev Open-Source Package Vulnerabilities (npm/PyPI/Go/Maven)** | `api.osv.dev/v1/query` | DevSecOps·보안 AI 에이전트 (6호 CISA KEV 시너지) |
| **18호** | **UK Companies House / EU Open Data / 한국 공공데이터(API 키 보유 시)** | 각국 공식 API | 글로벌 KYC/B2B 리드 (9호 GLEIF 시너지) |

---

## 6. 수익 모니터링 & 성장 루틴 (주 1회 10분)

1. **주간 성과 점검**:
   - [Apify Monetization Insights](https://console.apify.com/actors/insights/monetization): 유료 유저 수, 실행 수, 순수익 확인.
   - [Apify Acquisition Insights](https://console.apify.com/actors/insights/acquisition): 어떤 Actor에 검색 조회수(Detail views)가 붙는지 파악.
2. **잘 팔리는 Actor 집중 강화 (80/20 법칙)**:
   - 조회수·실행 수가 붙는 상위 2~3개 Actor에 필터 고도화, 영문 README 사례 보강, 관련 파생 Actor(예: 바이오·금융 시리즈) 추가.
3. **외부 무료 유입 채널 등록 (선택)**:
   - MCP 디렉토리(`mcpservers.org`, `smithery.ai`, `glama.ai` 등)에 우리 Apify MCP Actor 링크 등록 → AI 에이전트 개발자 자연 유입 가속.

---

## 7. 다음 세션에서 바로 이어가는 법

새 대화창을 열었을 때 아래처럼 한 줄만 입력하면 바로 이어서 작업합니다:
> `C:\Users\vsran\.gemini\antigravity\scratch\apify-money-factory\PLAYBOOK.md 읽고 현재 상태 확인한 뒤 11호부터 이어서 진행하자.`
