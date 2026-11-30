# 전통혼례 퓨전 모바일 청첩장

최희재 ♥ 이혜진 — 한국 전통혼례 무드(한지·매듭·매화·처마·청사초롱)와 현대 웨딩 매거진 UI를 결합한 모바일 청첩장입니다.
**React 19 + TypeScript + Vite 6 + Tailwind CSS 4 + Framer Motion 12 + Swiper 11 + Lucide React + Kakao Maps/SDK**

> ⚠️ 연락처 · 계좌번호 · 주소 · 좌표 · 사진은 모두 **샘플**입니다. 실제 정보로 교체하기 전에는 공유하지 마세요.

---

## 1. 구현된 기능

| # | 섹션 | 주요 기능 |
|---|---|---|
| 01 | 전통 서찰 오프닝 | 띠지·매듭이 풀리고 봉투 덮개가 열리며 서찰이 올라오는 애니메이션, 건너뛰기, `sessionStorage`로 세션 내 1회만 노출 |
| 02 | 메인 커버 | 전체 화면 대표 사진(우선 로딩), 그라데이션, 금선 프레임, 스크롤 유도 |
| 03 | 초대의 글 | 매듭 장식, 명조 본문, 양가 혼주(故 표기 지원), 산수화·매화, 꽃잎 효과 |
| 04 | 신랑·신부 | 아치형 창호 프레임 사진, 전화/문자(`tel:`/`sms:`), 혼주 연락처 모달 |
| 05 | 우리의 이야기 | 세로 타임라인 (데이터 비우거나 `sections.story=false`면 숨김) |
| 06 | 웨딩 갤러리 | 비대칭 매거진 그리드(full/half), 전체화면 뷰어, 스와이프, 이전/다음, 번호 표시, 핀치·더블탭 줌, ←/→/ESC, Lazy Loading, 현재±1장만 로드 |
| 07 | 예식 안내 | 일시/장소, 예식장 사진, 예식일 강조 달력, **KST 기준** D-Day + 카운트다운, ICS 다운로드 + Google 캘린더 |
| 08 | RSVP | 측/성함/참석/동반(+/-)/식사/메시지, 총 인원·동반 인원 구분, 불참 시 비활성화, 검증, 확인 모달, 중복 제출 방지, 성공/실패, **응답 수정(PUT)** |
| 09 | 오시는 길 | 카카오 지도(지연 로딩·기본 조작 잠금으로 스크롤 방해 최소화·확대/축소), 주소 복사, 전화, 카카오맵/네이버지도/티맵 길찾기, 키 없을 때 대체 UI |
| 10 | 교통편 | 대중교통/자가용/셔틀 탭(WAI-ARIA, 방향키), 미운행 탭 숨김 |
| 11 | 예식 순서 | 전통 청록 배경 세로 타임라인 |
| 12 | 마음 전하실 곳 | 신랑/신부 측 아코디언, 계좌 복사 + Toast |
| 13 | 축하 메시지 | 목록/더보기/작성 모달, 로딩 스켈레톤·빈 목록·오류 재시도, 허니팟·재작성 제한, 텍스트 노드 렌더링(XSS 방지) |
| 14 | FAQ | 아코디언 |
| 15 | 엔딩 | 낮→밤 전환 그라데이션, 보름달·처마·청사초롱(빛 번짐)·별·매화, 감사 인사, 카카오톡 공유/링크 복사/Web Share |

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
| `VITE_USE_MOCK_API` | `true`면 Mock API, `false`면 실제 서버 | `true` |
| `VITE_API_BASE_URL` | 실제 백엔드 주소 (예: `https://api.example.com`) | 비어 있으면 강제로 Mock |
| `VITE_MOCK_FAIL_RATE` | Mock 실패 확률(0~1) — 오류 UI 확인용 | `0` |
| `VITE_SITE_URL` | 배포 주소(끝 `/` 포함). OG 이미지·공유 링크 절대경로 | 현재 주소 |
| `VITE_BASE_PATH` | 빌드 base 경로 | `./` |

**카카오 설정**: [Kakao Developers](https://developers.kakao.com) → 앱 생성 → *플랫폼 > Web*에 배포 도메인과 `http://localhost:5173` 등록 → *카카오맵* 사용 설정 ON → JavaScript 키 사용.
JavaScript 키는 도메인 제한을 전제로 공개되는 키입니다. **REST/Admin 키나 서버 비밀값은 절대 `VITE_` 변수에 넣지 마세요** (빌드 결과에 그대로 포함됩니다).

**GitHub Pages 배포 시**: 저장소 *Settings → Secrets and variables → Actions → Variables*에 위 변수를 등록하면 `.github/workflows/static.yml`이 빌드 시 주입합니다. *Settings → Pages → Source*는 **GitHub Actions**로 설정합니다.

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
- `decorations` — 디자인 리소스 교체 지점. 경로를 넣으면 내장 SVG 대신 해당 이미지 사용
  (`knot`, `plum`, `eaves`, `landscape`, `lantern`, `moon`, `nightHanok`, `goldFrame`)

공유 문구(`share.title/description`)는 빌드 시 `index.html`의 `<title>`·OG 태그로 자동 주입됩니다.

---

## 6. 실제 백엔드(Spring Boot) 연동

### API 계약 (임시)

| Method | Path | Body / Query | Response `data` |
|---|---|---|---|
| POST | `/api/v1/wedding/rsvp` | `RsvpRequest` | `RsvpResponse` |
| PUT | `/api/v1/wedding/rsvp/{id}` | `RsvpRequest` + 헤더 `X-Rsvp-Edit-Token` | `RsvpResponse` |
| GET | `/api/v1/wedding/guestbook?page=0&size=4` | – | `PageResponse<GuestbookEntry>` |
| POST | `/api/v1/wedding/guestbook` | `GuestbookCreateRequest` | `GuestbookEntry` |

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
- 응답 수정: POST 응답의 `id`·`editToken`을 **메모리에만** 보관(새로고침 시 사라짐)하고 PUT 시 헤더로 전송합니다. 개인정보는 localStorage에 저장하지 않습니다.

### 서버 측에서 반드시 해야 할 것

- CORS: 배포 도메인 허용 (`Content-Type`, `X-Rsvp-Edit-Token` 헤더)
- Bean Validation으로 길이/필수값 재검증 (프론트 검증은 UX용일 뿐)
- 방명록: HTML 이스케이프 또는 저장 시 sanitize, 허니팟 필드 `website`에 값이 있으면 거부, IP 기준 Rate limit
- `totalCount`는 서버에서 `attending ? companionCount + 1 : 0`으로 재계산
- 삭제/관리 기능: `GuestbookCreateRequest.password`(해시 저장) + `DELETE /guestbook/{id}` 추가 예정 구조

---

## 7. 테스트 · 빌드 결과

- `npm run build` (tsc + vite build) — 오류 없음. 초기 JS gzip 약 166KB (react/motion/swiper 청크 분리)
- `npm test` — 21개 단위 테스트 통과 (D-Day KST 경계, 달력, ICS/Google 캘린더, 지도 링크, 검증, Mock API)
- Playwright 상호작용 검증 25개 항목 통과 (dev/preview 모두): 오프닝·재방문 생략, RSVP 검증→확인→제출→수정, 중복 제출 방지, 스크롤 잠금/해제, 갤러리 열기·키보드·버튼·ESC, 탭, 계좌 복사·클립보드, 방명록 더보기·검증·등록·XSS 이스케이프, FAQ, 플로팅 메뉴 — 콘솔 오류 0건
- 320 / 375 / 390 / 430 / 768 / 1440px 렌더링 — 가로 넘침 0px, PC에서 중앙 480px 컬럼

---

## 8. 미구현 · 외부 연동 필요 항목

| 항목 | 상태 |
|---|---|
| 디자인 리소스 (한지·매듭·매화·처마·산수화·청사초롱·보름달 등) | 현재 **코드로 그린 SVG/CSS 임시 리소스**. 이미지 생성 기능을 사용하지 않았으며, 정식 에셋 제공 시 `decorations` 설정 또는 `src/components/decorations/*`·`src/assets/decorations/*` 교체 |
| 실제 사진 · 배경음악 | 사진은 임시 그래픽, 음원 파일은 미포함 (사용 권한 확보된 파일을 `public/music/bgm.mp3`로) |
| 카카오 지도/공유 | 키 등록·도메인 설정 필요. 키 없이도 대체 UI로 동작 |
| 티맵 | 웹 길찾기가 없어 모바일 앱 스킴만 지원(미설치 시 스토어). 스토어 링크 ID는 배포 전 확인 권장 |
| 네이버지도 웹 | 앱 미설치·PC에서는 장소 **검색** 페이지로 연결(웹 길찾기 URL 규격이 공개 문서로 보장되지 않아 검색으로 대체) |
| 실제 백엔드 | API 계약·클라이언트만 준비. 출발지 기반 경로 검색은 외부 지도 앱에 위임 (임의 경로 데이터 표시 안 함) |
| 폰트 | Pretendard/마루부리/Noto Serif KR/Nanum Brush Script를 CDN으로 로드(OFL). 오프라인 환경이 필요하면 self-host |
