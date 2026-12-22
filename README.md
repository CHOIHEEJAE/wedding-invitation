# 전통혼례 퓨전 모바일 청첩장

최희재 ♥ 이혜진 — **시네마틱 한옥** 콘셉트의 모바일 청첩장입니다. 하객이 한옥 대문을 열고 햇살 드는 마당으로 들어가 두 사람의 이야기를 본 뒤, 달빛 비치는 한옥에서 감사 인사를 받는 한 편의 세로 스크롤 영화처럼 구성했습니다.
(디자인 명세·시안: `docs/design/cinematic/`)
**React 19 + TypeScript + Vite 6 + Tailwind CSS 4 + Framer Motion 12 + Swiper 11 + Lucide React + Kakao Maps/SDK**

> ⚠️ 연락처 · 계좌번호 · 주소 · 좌표 · 사진은 모두 **샘플**입니다. 실제 정보로 교체하기 전에는 공유하지 마세요.

---

## 1. 구현된 기능

| # | 섹션 | 주요 기능 |
|---|---|---|
| 01 | 한옥 대문 오프닝 (`OpeningGate`) | 닫힌 대문으로 카메라가 다가서고 문틈 빛이 숨쉼 → '초대장 열기' 시 빛이 번지며 좌우 문짝이 바깥으로 밀려나고(1.6s) 마당(courtyard-day)이 1.06→1로 드러남 → 마당 문구 → 마당 안으로 걸어 들어가듯 확대·페이드되며 메인 커버로 이어짐. 건너뛰기, `sessionStorage` 실행 여부만 저장, reduced-motion 즉시 전환, 이미지 실패 시에도 진입 가능 |
| 02 | 메인 커버 | 방금 연 대문의 문짝·상인방이 대표 사진을 감싸는 프레임, 위·아래 최소 그라데이션, 낙관(囍), 스크롤 시 사진 24px 패럴랙스·문구 페이드 |
| 03 | 초대의 글 | 창호 빛·그림자(changho-light) + 한지 레이어, 처마 끝 등(패럴랙스), 명조 본문, 양가 혼주, 산수화 |
| 04 | 신랑·신부 | 매거진식 비대칭 배치(사진 좌/우 교차, 어긋난 금선 프레임, 세로 라벨), 전화/문자, 혼주 연락처 모달 |
| 05 | 우리의 이야기 | 세로 타임라인 (데이터 비우거나 `sections.story=false`면 숨김) |
| 06 | 갤러리 | 첫 장 전면(full-bleed) + 어긋난 2열 매거진 레이아웃(full/half), No. 번호, 전체화면 뷰어, 스와이프, 이전/다음, 번호 표시, 핀치·더블탭 줌, ←/→/ESC, Lazy Loading, 현재±1장만 로드 |
| 07 | 예식 안내 | 일시/장소, 예식장 사진, 예식일 강조 달력, **KST 기준** D-Day + 카운트다운, ICS 다운로드 + Google 캘린더 |
| 08 | RSVP | 측/성함/참석/동반(+/-)/식사/메시지, 총 인원·동반 인원 구분, 불참 시 비활성화, 검증, 확인 모달, 중복 제출 방지, 성공/실패, **응답 수정(PUT)** |
| 09 | 오시는 길 | 카카오 지도(지연 로딩·기본 조작 잠금으로 스크롤 방해 최소화·확대/축소), 주소 복사, 전화, 카카오맵/네이버지도/티맵 길찾기, 키 없을 때 대체 UI |
| 10 | 교통편 | 대중교통/자가용/셔틀 탭(WAI-ARIA, 방향키), 미운행 탭 숨김 |
| 11 | 예식 순서 | 한지 위 세로 타임라인 (비어 있으면 '확정되는 대로 안내') |
| 12 | 마음 전하실 곳 | 신랑/신부 측 아코디언, 계좌 복사 + Toast |
| 13 | 축하 메시지 | 해 질 녘 처마 밑 등불이 켜지는 장식 + 목록/더보기/작성 모달, 로딩 스켈레톤·빈 목록·오류 재시도, 허니팟·재작성 제한, 텍스트 노드 렌더링(XSS 방지) |
| 14 | FAQ | 아코디언 |
| — | 낮→밤 전환 (`CinematicTransition`) | 스크롤에 따라 해가 지고 달이 뜨며 장밋빛 황혼 → 달빛 남색. transform/opacity만 사용, 스크롤 가로채기 없음 |
| 15 | 엔딩 | 달빛 한옥(courtyard-night, 원본 비율 유지로 달·등불 보존), 등불 광원 레이어만 opacity 0.85↔1 로 숨쉼, 감사 인사, 카카오톡 공유/링크 복사/Web Share |

**색 흐름**: 본문 섹션은 켜진 섹션 수에 맞춰 낮(한지) → 따뜻한 베이지 → 오후 금빛 → 노을 살구 → 해 질 녘 장밋빛 색 램프를 나눠 갖고(`components/cinematic/sceneTone.tsx`), 고정 한지 배경 위에 반투명으로 얹혀 이음새 없이 이어집니다. 섹션을 꺼도 흐름이 끊기지 않습니다.

**공통**: 하단 플로팅 메뉴(RSVP·오시는 길·배경음악·맨 위로, 아래로 스크롤 시 자동 숨김), 배경음악(기본 OFF, 사용자 조작 후 재생), OG 메타 자동 주입, `noindex`, `prefers-reduced-motion` 지원, 모달 스크롤 잠금(iOS 대응)·포커스 트랩·ESC, 사진 누락 시 대체 이미지.

---

## 2. 실행 방법

```bash
npm install
```

```bash
npm run dev        # http://localhost:5173
```

```bash
npm run build      # 타입 검사 + 프로덕션 빌드 → dist/
npm run preview    # 빌드 결과 확인
npm test           # 단위 테스트 (Vitest)
```

Node.js 20 이상 권장 (22에서 검증).

---

## 3. 환경변수

`.env.example`을 `.env.local`로 복사해서 값을 채웁니다. (`.env.local`은 git에 올라가지 않습니다)

| 변수 | 설명 | 기본 |
|---|---|---|
| `VITE_KAKAO_JS_KEY` | 카카오 **JavaScript 키** (지도 + 공유 공용) | 비어 있음 → 지도 대체 UI, 공유는 Web Share/링크 복사로 대체 |
| `VITE_USE_MOCK_API` | `true`면 Mock API, `false`면 실제 API | `true` (프로덕션 빌드는 `false`) |
| `VITE_USE_MOCK_RSVP` / `VITE_USE_MOCK_GUESTBOOK` | 기능별 덮어쓰기 | `VITE_USE_MOCK_API` 따름 |
| `VITE_API_BASE_URL` | 별도 백엔드 주소 (예: `https://api.example.com`) | 비우면 같은 도메인 `/api/*` (Worker) |
| `VITE_MOCK_FAIL_RATE` | Mock 실패 확률(0~1) — 오류 UI 확인용 | `0` |
| `VITE_SITE_URL` | 배포 주소(끝 `/` 포함). OG 이미지·공유 링크 절대경로 | 현재 주소 |
| `VITE_BASE_PATH` | 빌드 base 경로 | `./` |

**카카오 설정**: [Kakao Developers](https://developers.kakao.com) → 앱 생성 → *플랫폼 > Web*에 배포 도메인과 `http://localhost:5173` 등록 → *카카오맵* 사용 설정 ON → JavaScript 키 사용.
JavaScript 키는 도메인 제한을 전제로 공개되는 키입니다. **REST/Admin 키나 서버 비밀값은 절대 `VITE_` 변수에 넣지 마세요** (빌드 결과에 그대로 포함됩니다).

**배포 (Cloudflare Workers)**: 정적 파일과 API(`/api/*`)를 Worker 하나로 서빙합니다. 설정은 `wrangler.jsonc`, API 코드는 `worker/index.ts`. GitHub Actions를 쓰지 않으므로 Actions 예산·저장 공간 제한과 무관합니다.

1. [Cloudflare 대시보드](https://dash.cloudflare.com) → *Workers & Pages* → *Create* → *Import a repository* → GitHub 연결 후 이 저장소 선택
2. 빌드 설정: Build command `npm run build`, Deploy command `npx wrangler deploy`, Root directory 비움(저장소 루트)
3. *Deploy* → `https://wedding-invitation.<계정 서브도메인>.workers.dev` 로 열림. 이후 `main` push 마다 자동 배포
4. 배포 주소가 정해지면 `.env.production`의 `VITE_SITE_URL`을 그 주소(끝 `/` 포함)로 채우기 (또는 대시보드 *Settings → Build → Variables and secrets*에 `VITE_SITE_URL` 등록)
5. Kakao Developers *플랫폼 > Web 사이트 도메인*에 새 주소 추가 (지도·공유 모두 이 목록으로 도메인 검사)

- 동작 확인: `https://<배포 주소>/api/v1/health` → `{"success":true,"data":{"status":"UP",...}}`
- **RSVP·방명록 저장소(D1)**: `wrangler.jsonc`의 `d1_databases`(binding `DB`, 이름 `wedding-db`). `database_id`를 비워 두면 첫 배포 때 자동 생성되고, 테이블은 Worker가 첫 요청 때 만든다(`worker/db.ts`).
- **관리자 조회**: Worker 시크릿 `ADMIN_TOKEN` 등록 후 `https://<배포 주소>/admin/` 에서 토큰 입력 → 집계·목록·CSV. 원본 데이터는 대시보드 *Storage & Databases → D1 → wedding-db → Console* 에서도 SQL로 조회/삭제 가능.
- **스팸·중복 대비**: 서버 재검증(필드·길이·인원), 총 인원 서버 재계산, 허니팟, 같은 출처(Origin) 확인, 같은 IP 10분 5건 제한(IP는 해시만 저장), 수정 토큰은 해시만 저장.
- 로컬: `npm run cf:dev` (빌드 후 `wrangler dev`로 정적 파일 + API를 함께 실행, http://localhost:8787)
- 개인 도메인: Worker *Settings → Domains & Routes*에서 추가. 단, Workers는 **네임서버가 Cloudflare에 있는 도메인만** 연결됩니다.
- 무료 한도(2026-11 공식 문서 기준): 정적 파일 요청 무료·무제한 / Worker(API) 요청 하루 10만 건, 요청당 CPU 10ms / 빌드 월 3,000분 / 파일 수 버전당 2만 개, 파일당 25MiB.

---

## 4. 사진 교체 방법

`public/images/` 아래 파일을 **같은 이름으로 덮어쓰기만** 하면 됩니다. 소스 수정은 필요 없습니다.

```text
public/
├── images/
│   ├── wedding/
│   │   ├── hero.webp            대표 사진 (세로, 권장 1080×1620 이상)
│   │   ├── groom.webp / bride.webp   프로필 (3:4)
│   │   ├── story-01.webp / story-02.webp   이야기 (4:3)
│   │   ├── gallery-01 ~ 10.webp  갤러리
│   │   └── ending.webp          엔딩 (3:4)
│   ├── venue/venue.webp         예식장 (16:10)
│   ├── cinematic/               오프닝·장면 배경 (경로는 decoration.config.ts 의 cinematicAssets)
│   │   ├── gate-left/right.webp  대문 좌·우 절반 (gate-closed 를 정확히 반으로 나눈 256×768)
│   │   ├── courtyard-day.webp    대문 너머 낮의 마당 (커버의 문 프레임에도 사용)
│   │   ├── changho-light.webp    초대의 글 배경
│   │   └── courtyard-night.webp  엔딩 배경 (달·등불 포함)
│   └── fallback.svg             사진 누락 시 대체 이미지
├── og-image.jpg                 공유 썸네일 (1200×630)
└── music/bgm.mp3                배경음악 (없으면 안내 메시지)
```

- 갤러리 사진의 **장수·비율·배치(full/half)** 를 바꾸려면 `wedding.config.ts`의 `gallery` 배열만 수정합니다. `aspectRatio`를 실제 비율과 맞추면 로딩 중 레이아웃이 흔들리지 않습니다.
- WebP 권장 (가로 1080~1600px, 품질 75~82). 다른 확장자를 쓰려면 config의 경로만 바꾸면 됩니다.
- 현재 들어있는 사진은 `npm run generate:placeholders`로 만든 **임시 그래픽**입니다. (기존 파일은 덮어쓰지 않음, `-- --force`로 강제 재생성)

---

## 5. 결혼식 정보 수정

**`src/config/wedding.config.ts` 한 파일**에서 모두 관리합니다 (타입 `src/types/wedding.ts`로 오타 검출).

- 신랑·신부 이름/소개/연락처/사진, 양가 혼주(`deceased: true` → 故 표기)
- `dateTime` — 반드시 타임존 포함 (`2027-04-17T12:30:00+09:00`)
- `venue` — 이름/홀/층/주소/전화/**위도·경도**(카카오맵에서 장소 우클릭 → 좌표 확인)
- 초대 문구 · 이야기 · 교통편 · 예식 순서 · 계좌 · FAQ · 엔딩 문구 · 공유 문구 · 배경음악
- `sections` — 섹션별 on/off (`transport.shuttle.enabled=false` → 셔틀 탭만 숨김)
- 전통 장식 이미지는 아래 **5-1. 전통 장식 에셋** 참고 (`src/config/decoration.config.ts`)

공유 문구(`share.title/description`)는 빌드 시 `index.html`의 `<title>`·OG 태그로 자동 주입됩니다.


### 5-1. 전통 장식 에셋

`public/images/decorations/` 의 에셋(WebP + PNG 원본)을 사용합니다. 경로·비율은 **`src/config/decoration.config.ts`** 한 곳에서 관리하며 `manifest.json`과 같은 값입니다 (어긋나면 `npm test` 실패).

- **교체**: 같은 파일명으로 덮어쓰면 코드 수정 없이 반영됩니다. 비율이 다른 이미지로 바꿀 때만 config의 `width/height`를 갱신하세요.
- **WebP 우선**: `<picture>`로 WebP를 먼저 쓰고, 실패하면 PNG로 자동 전환, 둘 다 실패하면 장식만 숨깁니다(깨진 아이콘 없음).
- **독립 레이어**: 모든 장식은 `DecorImage` 컴포넌트(`position:absolute`, `pointer-events:none`, `aria-hidden`, `alt=""`)이며 부모 섹션은 `isolate`로 콘텐츠 뒤에 깔립니다. 화면 밖 장식은 지연 로딩.
- **한지 배경**: 반복 이음새가 생기지 않도록 타일링하지 않고, 청첩장 컬럼 뒤에 고정된 한 장(`position:fixed`, `100lvh`)으로 깝니다. 로딩 실패 시에도 `#F5F0E5` 유지.

| 에셋 | 사용 위치 | 크기 기준 |
|---|---|---|
| `hanji-bg` | 전체 배경, 카드·모달 바탕 | cover |
| `gold-frame` | 오프닝 고정 비율 프레임 (원본 비율 유지) | 화면 폭/높이 중 작은 쪽 |
| `hanok-eaves` | 오프닝 좌측 상단 (등불 포함 → 오프닝엔 별도 등불 없음) | 폭 74% |
| `plum-corner` | 오프닝·초대글·오시는 길 우측 상단, 마음 전하실 곳 좌측 상단(좌우 반전), 엔딩 우측 하단(상하 반전) | 폭 40~54% |
| `maedeup-knot` | 오프닝 봉투 띠지(풀림 애니메이션), 초대글 상단 | 높이 기준 (좌우 투명 여백 영향 없음) |
| `lattice-tl/tr/bl/br` | 예식 안내 달력·RSVP 카드 네 모서리, 신랑·신부 상단, 예식 순서 좌상/우하, 오프닝 봉투 하단 | 40~68px |
| `ink-footer` | 오프닝 하단, 초대글·교통편·FAQ 하단(FAQ → 엔딩 해 질 녘 전환), 지도 대체 UI | 폭 100% |
| `lanterns` | 엔딩 좌측 상단 (야간 배경은 CSS 남색 그라데이션) | 높이 기준, 가시 폭 약 90px |
| `lattice-corners` | 정사각형 장식 전용 — 현재 정사각형 요소가 없어 미사용 | – |

보름달·꽃잎·야간 산수화는 에셋 팩에 없어서 기존 SVG/CSS 장식을 유지합니다. 디자인 기준 이미지는 `docs/design/`에 보관했습니다(배포 결과물에는 포함되지 않음).

---

## 6. 실제 백엔드(Spring Boot) 연동

### API 계약 (임시)

| Method | Path | Body / Query | Response `data` |
|---|---|---|---|
| POST | `/api/v1/wedding/rsvp` | `RsvpRequest` | `RsvpResponse` (+ `editToken` 1회 발급) ✅ 구현 |
| GET | `/api/v1/wedding/rsvp/mine` | 쿠키 `rsvp_keys` | `RsvpResponse[]` (이 브라우저에서 보낸 응답) ✅ 구현 |
| PUT | `/api/v1/wedding/rsvp/{id}` | `RsvpRequest` + 쿠키 `rsvp_keys` 또는 헤더 `X-Rsvp-Edit-Token` | `RsvpResponse` ✅ 구현 |
| GET | `/api/v1/admin/rsvp[?format=csv]` | 헤더 `Authorization: Bearer <ADMIN_TOKEN>` | `{ summary, items }` 또는 CSV ✅ 구현 |
| GET | `/api/v1/wedding/guestbook?page=0&size=4` (size ≤ 20) | – | `PageResponse<GuestbookEntry>` (최신순) ✅ 구현 |
| POST | `/api/v1/wedding/guestbook` | `GuestbookCreateRequest` (`password` 4~20자 필수) | `GuestbookEntry` ✅ 구현 |
| DELETE | `/api/v1/wedding/guestbook/{id}` | `{ "password": "..." }` | `{ id }` ✅ 구현 |
| GET | `/api/v1/admin/guestbook` | 헤더 `Authorization: Bearer <ADMIN_TOKEN>` | `{ items }` ✅ 구현 |
| DELETE | `/api/v1/admin/guestbook/{id}` | 헤더 `Authorization: Bearer <ADMIN_TOKEN>` | `{ id }` ✅ 구현 |

모든 응답은 공통 포맷을 따릅니다 (`src/types/api.ts`):

```json
{ "success": true, "data": { ... }, "error": null }
{ "success": false, "data": null, "error": { "code": "VALIDATION_ERROR", "message": "성함을 입력해 주세요.", "fieldErrors": [{ "field": "name", "message": "..." }] } }
```

### 구조

```text
컴포넌트 → api/rsvpApi.ts, api/guestbookApi.ts (인터페이스)
              ├─ http 구현  → api/apiClient.ts (fetch, 타임아웃, 응답 언래핑, ApiError 정규화)
              └─ mock 구현  → mocks/*.ts (메모리 저장, 지연/실패 시뮬레이션)
```

- 전환: `.env.local`에서 `VITE_USE_MOCK_API=false`, `VITE_API_BASE_URL=https://...` 설정 → 끝. 컴포넌트 수정 없음.
- Mock 모드에서는 RSVP·방명록 하단에 **"체험 모드 · 실제로 전달되지 않습니다"** 배지가 표시되어 실제 제출과 구분됩니다.
- 응답 수정: 서버가 응답 `id`·수정 토큰을 HttpOnly 쿠키(`rsvp_keys`, 400일)로 내려, 같은 브라우저로 다시 오면 보낸 응답을 보여주고 수정할 수 있습니다. 쿠키에 이름 등 개인정보는 없고, 브라우저가 다르면(카카오톡 안 ↔ Safari/Chrome) 공유되지 않습니다.

### 서버 측에서 반드시 해야 할 것

- CORS: 배포 도메인 허용 (`Content-Type`, `X-Rsvp-Edit-Token` 헤더)
- Bean Validation으로 길이/필수값 재검증 (프론트 검증은 UX용일 뿐)
- 방명록 (`worker/guestbook.ts`에 구현됨): 출력은 React 텍스트 노드라 HTML 해석 없음, 허니팟 `website` 거부, IP 해시 기준 10분 3건 제한, 같은 IP·이름·내용 1시간 내 중복 거부(409), 링크 포함 글 거부, 비밀번호는 PBKDF2(소금값 포함) 해시만 저장, 비밀번호 10회 틀리면 10분 차단
- `totalCount`는 서버에서 `attending ? companionCount + 1 : 0`으로 재계산
- 관리자 페이지 `/admin/`에서 참석 응답 조회·CSV와 방명록 삭제를 함께 할 수 있습니다.

---

## 7. 테스트 · 빌드 결과

### 시네마틱 리뉴얼 검증 (2026-11-30)
- `npm run typecheck`(앱+worker) · `npm test` 24개 통과(장면 에셋 ↔ asset-manifest.json 검사 추가) · `npm run build` 성공
- Playwright: 오프닝 개방 단계별 프레임, 건너뛰기/재진입 생략, 스크롤 잠금 해제, 갤러리 모달(번호·ESC·포커스 복귀), RSVP 불참 시 식사 비활성화·검증 문구, 빈 계좌 복사 비활성화, 방명록 작성 모달, 플로팅 메뉴 — 페이지 오류 0건
- 320 / 390 / 768 / 1440px 가로 넘침 0px, reduced-motion 에서 오프닝 즉시 전환
- 장면 이미지(512×768)는 해상도가 낮아 고해상도 폰에서는 다소 부드럽게 보일 수 있습니다. 같은 이름의 고해상도 파일(2:3 비율 유지, 대문 좌우는 정확히 반)로 바꾸면 그대로 적용됩니다.

### 이전 버전

- `npm run build` (tsc + vite build) — 오류 없음. 초기 JS gzip 약 166KB (react/motion/swiper 청크 분리)
- `npm test` — 22개 단위 테스트 통과 (장식 config ↔ manifest.json 일치 검사 포함) (D-Day KST 경계, 달력, ICS/Google 캘린더, 지도 링크, 검증, Mock API)
- Playwright 상호작용 검증 25개 항목 통과 (dev/preview 모두): 오프닝·재방문 생략, RSVP 검증→확인→제출→수정, 중복 제출 방지, 스크롤 잠금/해제, 갤러리 열기·키보드·버튼·ESC, 탭, 계좌 복사·클립보드, 방명록 더보기·검증·등록·XSS 이스케이프, FAQ, 플로팅 메뉴 — 콘솔 오류 0건
- 320 / 375 / 390 / 430 / 768 / 1440px 렌더링 — 가로 넘침 0px, PC에서 중앙 480px 컬럼

---

## 8. 미구현 · 외부 연동 필요 항목

| 항목 | 상태 |
|---|---|
| 디자인 리소스 | 에셋 팩 적용 완료 (5-1 참고). 보름달·꽃잎·야간 산수화만 SVG/CSS |
| 실제 사진 · 배경음악 | 사진은 임시 그래픽, 음원 파일은 미포함 (사용 권한 확보된 파일을 `public/music/bgm.mp3`로) |
| 카카오 지도/공유 | 키 등록·도메인 설정 필요. 키 없이도 대체 UI로 동작 |
| 티맵 | 웹 길찾기가 없어 모바일 앱 스킴만 지원(미설치 시 스토어). 스토어 링크 ID는 배포 전 확인 권장 |
| 네이버지도 웹 | 앱 미설치·PC에서는 장소 **검색** 페이지로 연결(웹 길찾기 URL 규격이 공개 문서로 보장되지 않아 검색으로 대체) |
| 실제 백엔드 | API 계약·클라이언트만 준비. 출발지 기반 경로 검색은 외부 지도 앱에 위임 (임의 경로 데이터 표시 안 함) |
| 폰트 | Pretendard/마루부리/Noto Serif KR/Nanum Brush Script를 CDN으로 로드(OFL). 오프라인 환경이 필요하면 self-host |
