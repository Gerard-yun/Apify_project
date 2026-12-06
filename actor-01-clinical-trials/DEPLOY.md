# Apify Store 배포 가이드 (1호 Actor: ClinicalTrials.gov Intelligence & MCP API)

로컬에 Node.js나 Docker가 없어도 **GitHub 연동 3분** 만에 Apify 클라우드에서 자동 빌드·출시할 수 있습니다.

## 1단계: Apify 무료 계정 만들기
1. [Apify Console](https://console.apify.com/) 가입 (무료, 신용카드 불필요)
2. 좌측 메뉴 **Actors → My Actors → Create new → Link Git repository** 선택

## 2단계: 이 폴더를 GitHub 레포에 올리기
1. GitHub에 새 레포지토리 생성 (예: `clinical-trials-intelligence-mcp`, Public 또는 Private 모두 가능)
2. `actor-01-clinical-trials` 폴더의 모든 파일을 푸시:
   - `.actor/actor.json`
   - `.actor/input_schema.json`
   - `.actor/pay_per_event.json`
   - `src/main.js`
   - `src/clinical_trials.js`
   - `Dockerfile`
   - `package.json`
   - `README.md`

## 3단계: Apify에서 빌드 & 수익화(Pay-Per-Event) 켜기
1. Apify Console에서 GitHub 레포 연결 → **Build** 클릭 (Apify 클라우드가 `Dockerfile`로 자동 빌드)
2. 빌드 완료 후 **Start** 버튼 눌러 테스트 실행 1회 (기본 입력값 `condition: "obesity"`로 결과 확인)
3. **Publication** 탭 이동:
   - **Make public in Apify Store** 켜기
   - **Monetization** → **Pay per event (PPE)** 선택 → `.actor/pay_per_event.json` 가격 확인 (`actor-start: $0.005`, `trial-extracted: $0.004`)
   - **Publish** 클릭 → 즉시 글로벌 스토어 + Apify MCP 서버(`mcp.apify.com`)에 자동 등록!

## 4단계: 정산 설정
- Apify Console → **Billing / Payouts**에서 PayPal 또는 해외 계좌 등록 (매월 자동 정산, 순수익의 80% 지급).
