import type { WeddingConfig } from '../types/wedding';

/**
 * ─────────────────────────────────────────────────────────────
 *  청첩장 중앙 설정 파일
 *  이 파일만 수정하면 청첩장 내용이 바뀝니다. (컴포넌트 수정 불필요)
 *
 *  ⚠️ 아래 값 중 연락처·계좌·주소·좌표는 모두 [샘플] 데이터입니다.
 *     실제 정보로 교체하기 전에는 배포/공유하지 마세요.
 *
 *  사진 경로는 public/ 폴더 기준입니다. (예: images/wedding/hero.webp → public/images/wedding/hero.webp)
 *  같은 이름의 파일로 덮어쓰기만 하면 소스 수정 없이 실제 사진이 적용됩니다.
 *
 *  📷 사진칸 이름표 (사진을 주고받을 때 쓰는 이름 ↔ 파일)
 *     커버        → images/wedding/hero.webp        맨 위 첫 화면 (세로 2:3)
 *     신랑        → images/wedding/groom.webp       신랑·신부 소개 (세로 3:4)
 *     신부        → images/wedding/bride.webp       신랑·신부 소개 (세로 3:4)
 *     갤러리-1~10 → images/wedding/gallery-01~10.webp  '우리의 계절' (1~3은 미리보기에도 노출)
 *     감사합니다  → images/wedding/ending.webp      맨 아래 감사 인사 (세로 3:4, 위가 둥근 아치)
 *     공유썸네일  → og-image.jpg                    카카오톡·링크 공유 미리보기 (1200×630)
 *     예식장      → images/venue/venue.webp         예식 안내 (현재 실제 김해한옥체험관 사진)
 * ─────────────────────────────────────────────────────────────
 */

const W = 'images/wedding';

/** 김해시 관광 상세 페이지 링크 */
const G = (type: string, idx: number) => `https://www.gimhae.go.kr/tour/move_detail.do?type=${type}&idx=${idx}`;

/** 예식 소요 시간(분). 캘린더 일정 길이와 FAQ 문구에 함께 쓰입니다. */
const CEREMONY_MINUTES = 30;

export const weddingConfig: WeddingConfig = {
  groom: {
    name: '최희재',
    birthOrder: '장남',
    phone: '010-4312-3218',
    introduction: '묵묵히 곁을\n지키는 사람.\n당신의 하루가\n편안하도록\n늘 곁에 있겠습니다.',
    photo: `${W}/groom.webp`,
    father: { name: '최종현', phone: '010-7672-7817' },
    mother: { name: '이영은', phone: '010-9877-3847' },
  },
  bride: {
    name: '이혜진',
    birthOrder: '장녀',
    phone: '010-5649-8801',
    introduction: '작은 일에도\n웃음이 많은 사람.\n함께하는 모든 계절을\n따뜻하게 채우겠습니다.',
    photo: `${W}/bride.webp`,
    // 연락처 미정: 빈칸이면 이름만 보이고 전화/문자 버튼이 비활성화됩니다.
    father: { name: '이경식', phone: '' },
    mother: { name: '이명자', phone: '' },
  },

  dateTime: '2027-04-17T12:00:00+09:00',
  durationMinutes: CEREMONY_MINUTES,
  timeZone: 'Asia/Seoul',

  venue: {
    name: '김해 한옥 체험관',
    hall: '',
    roadAddress: '경남 김해시 왕릉길 40 김해한옥체험관',
    jibunAddress: '경남 김해시 봉황동 425-13',
    tel: '055-322-4735',
    // 좌표(lat/lng)를 비우면 지도는 도로명 주소(실패 시 내비 검색어)로 위치를 찾고,
    // 지도 앱 버튼은 내비 검색어로 검색 화면을 엽니다.
    photo: 'images/venue/venue.webp',
    navigationKeyword: '김해 한옥 체험관',
  },

  hero: {
    photo: `${W}/hero.webp`,
    headline: '저희, 결혼합니다',
  },

  opening: {
    title: '소중한 분들을 초대합니다',
    subtitle: 'WEDDING INVITATION',
    buttonLabel: '청첩장 열기',
  },

  invitation: {
    title: '모시는 말씀',
    lines: [
      '결이 닮은 두 사람이 만나',
      '앞으로의 길을 따로 또 같이 걷기로 했습니다.',
      '옛 선조들이 마당에 모여 기쁜 날을 나눈 것과 같이',
      '현대적으로 전통을 계승하는',
      '작은 혼인잔치를 엽니다.',
      '',
      '오시어, 정성껏 준비한 잔치를 즐기시며',
      '두 사람의 첫 걸음을 축복해 주시면 감사하겠습니다.',
    ],
  },

  // '우리 이야기' 섹션 미사용 (sections.story = false)
  story: [],

  // layout: full(전체 너비) / half(2열). half 는 2장씩 짝을 맞추면 가장 보기 좋습니다.
  gallery: [
    { src: `${W}/gallery-01.webp`, alt: '웨딩 사진 1', layout: 'full', aspectRatio: 4 / 5 },
    { src: `${W}/gallery-02.webp`, alt: '웨딩 사진 2', layout: 'half', aspectRatio: 3 / 4 },
    { src: `${W}/gallery-03.webp`, alt: '웨딩 사진 3', layout: 'half', aspectRatio: 3 / 4 },
    { src: `${W}/gallery-04.webp`, alt: '웨딩 사진 4', layout: 'full', aspectRatio: 3 / 2 },
    { src: `${W}/gallery-05.webp`, alt: '웨딩 사진 5', layout: 'half', aspectRatio: 3 / 4 },
    { src: `${W}/gallery-06.webp`, alt: '웨딩 사진 6', layout: 'half', aspectRatio: 3 / 4 },
    { src: `${W}/gallery-07.webp`, alt: '웨딩 사진 7', layout: 'full', aspectRatio: 4 / 5 },
    { src: `${W}/gallery-08.webp`, alt: '웨딩 사진 8', layout: 'half', aspectRatio: 3 / 4 },
    { src: `${W}/gallery-09.webp`, alt: '웨딩 사진 9', layout: 'half', aspectRatio: 3 / 4 },
    { src: `${W}/gallery-10.webp`, alt: '웨딩 사진 10', layout: 'full', aspectRatio: 3 / 2 },
  ],

  // 블록이 빈 배열([])이면 탭은 보이고 '확정되는 대로 안내드리겠습니다.' 문구가 표시됩니다. 탭을 아예 숨기려면 enabled: false.
  transport: {
    publicTransport: {
      enabled: true,
      blocks: [
        {
          title: '경전철',
          lines: ['수로왕릉역 하차 후 2번 출구로 나와서', '김해도서관 방면으로 도보 10분'],
        },
      ],
      // 버튼을 누르면 카카오맵 대중교통 길찾기(출발지 → 한옥체험관)가 바로 열립니다. 빼려면 routeSearch 를 지우세요.
      // 좌표는 카카오맵에서 경로가 정상으로 나오는 것을 확인한 값 (김해공항은 국제선 청사·공항역 부근)
      routeSearch: {
        destination: { name: '김해한옥체험관', lat: 35.2343644, lng: 128.8766858 },
        origins: [
          { label: '김해공항', name: '김해공항', lat: 35.1733, lng: 128.9467 },
          { label: '부산역', name: '부산역', lat: 35.1151, lng: 129.0422 },
          { label: '사상역', name: '사상역', lat: 35.1626, lng: 128.9857 },
        ],
      },
    },
    car: {
      enabled: true,
      blocks: [
        {
          title: '주차 안내',
          lines: [
            '예식장에는 전용 주차장이 없어 근처 공영·유료 주차장을 이용해 주셔야 합니다.',
            '주변 주차 공간이 넉넉하지 않아 다소 불편하실 수 있어요. 오시는 길이 편안하시도록, 가능하시면 셔틀버스나 대중교통을 이용해 주시면 감사하겠습니다.',
          ],
          // 카카오맵 '김해한옥체험관 주변 주차장' 검색 결과 (수릉원·대성동고분박물관 공영주차장 등)
          link: { label: '근처 주차장 확인하기', url: 'https://map.kakao.com/link/search/김해한옥체험관 주차장' },
        },
        { title: '동김해 IC', lines: ['김해시청 → 김해경찰서 → 다리 직전 우회전 → 김해도서관 → 김해한옥체험관'] },
        { title: '서김해 IC', lines: ['좌회전 후 직진 → 외동사거리 우회전 → 직진 후 봉황교 지나 우회전 → 대성동 고분박물관 → 김해한옥체험관'] },
      ],
    },
    // 셔틀 미정: 탭은 유지하고 내용만 비워 둠
    shuttle: {
      enabled: true,
      blocks: [],
    },
  },

  // 오시는 길 지도의 '관광지 / 음식' 탭. 목록은 화면에서 예식장과 가까운 순으로 자동 정렬됩니다.
  // 출처: 김해시 누리집 '한옥체험관' 페이지의 주변정보(관광지·음식) 중 일부를 골라 옮김. 이름·주소·전화·좌표는 원문 그대로(주소 앞 '경남 김해시'만 통일해 붙임).
  // category(분류)는 원문에 없어 가게 이름으로 알 수 있는 것만 적었고, 모르는 곳은 비워 둠. 소개(description)는 원문에 없어 비워 둠.
  // 장소를 빼려면 줄을 지우고, 더하려면 같은 형식으로 추가하세요. 탭 전체를 숨기려면 enabled: false.
  nearby: {
    enabled: true,
    // 거리 계산 기준(김해시 페이지에 표기된 한옥체험관 좌표)
    origin: { lat: 35.2343644, lng: 128.8766858 },
    attractions: [
      { name: '김해 수로왕릉', address: '경남 김해시 왕릉길 26 (서상동)', tel: '055-332-1094', lat: 35.2348805, lng: 128.8772052, link: G('tourinfo', 265) },
      { name: '수릉원', address: '경남 김해시 분성로261번길 35 (봉황동)', tel: '055-330-4415', lat: 35.2350523, lng: 128.8757922, link: G('tourinfo', 296) },
      { name: '김해민속박물관', address: '경남 김해시 분성로261번길 35 (봉황동)', tel: '055-328-2646', lat: 35.2346354, lng: 128.8764108, link: G('tourinfo', 308) },
      { name: '회현동 벽화골목', address: '경남 김해시 가락로63번길 33 (봉황동)', tel: '055-359-1541', lat: 35.2315768, lng: 128.877922, link: G('tourinfo', 515) },
      { name: '김해 봉황동 유적', address: '경남 김해시 가락로63번길 51 (봉황동)', tel: '055-331-2360', lat: 35.23118, lng: 128.875642, link: G('tourinfo', 285) },
      { name: '김해 대성동고분군', address: '경남 김해시 가야의길 126 (대성동)', tel: '055-350-0401', lat: 35.2371546, lng: 128.8737668, link: G('tourinfo', 297) },
      { name: '대성동고분박물관', address: '경남 김해시 가야의길 126 (대성동)', tel: '055-350-0401', lat: 35.2387194, lng: 128.8751429, link: G('tourinfo', 305) },
      { name: '이우환 무한의 언덕', address: '경남 김해시 가야의길 126 (대성동) 대성동고분박물관 맞은편', tel: '055-338-1330', lat: 35.2362721, lng: 128.8725602, link: G('tourinfo', 945) },
      { name: '봉황대길(구.봉리단길)', address: '경남 김해시 김해대로2273번길 46 (봉황동)', lat: 35.2288861, lng: 128.8781345, link: G('tourinfo', 755) },
      { name: '김해한글박물관', address: '경남 김해시 분성로 221 (외동)', tel: '080-380-1009', lat: 35.231372, lng: 128.8704559, link: G('tourinfo', 999) },
      { name: '김해 수로왕비릉', address: '경남 김해시 가락로190번길 1 (구산동)', tel: '055-330-3949', lat: 35.242884, lng: 128.8775104, link: G('tourinfo', 275) },
      { name: '김해 구지봉', address: '경남 김해시 구산동', tel: '055-330-3949', lat: 35.2437372, lng: 128.8758406, link: G('tourinfo', 355) },
      { name: '국립김해박물관', address: '경남 김해시 가야의길 190 (구산동)', tel: '055-320-6800', lat: 35.2435299, lng: 128.8725865, link: G('tourinfo', 304) },
      { name: '연지공원', address: '경남 김해시 금관대로1368번길 7 (내동)', tel: '055-350-6311', lat: 35.2447391, lng: 128.8680532, link: G('tourinfo', 326) },
      { name: '김해 분산성', address: '경남 김해시 가야로405번안길 210-162 (어방동)', tel: '055-330-3921', lat: 35.2461067, lng: 128.8925468, link: G('tourinfo', 517) },
    ],
    food: [
      { name: '석정숯불갈비', category: '숯불갈비', address: '경남 김해시 분성로 297-7 (서상동) 1층', tel: '055-327-8840', lat: 35.2334059, lng: 128.8782893, link: G('restaurant', 77) },
      { name: '사랑채 한방오리', category: '오리', address: '경남 김해시 분성로307번길 16 (서상동) 2층', tel: '055-325-5292', lat: 35.2347719, lng: 128.8798731, link: G('restaurant', 1548) },
      { name: '회현당', category: '카페', address: '경남 김해시 가락로63번길 36 (봉황동)', tel: '070-7312-9955', lat: 35.2318529, lng: 128.8780118, link: G('restaurant', 366) },
      { name: '르안타이', address: '경남 김해시 왕릉로 9 (서상동)', tel: '055-331-0773', lat: 35.2346367, lng: 128.8802728, link: G('restaurant', 140) },
      { name: '본가야숯불', category: '숯불구이', address: '경남 김해시 가야의길 96 (봉황동)', tel: '055-324-3388', lat: 35.2341397, lng: 128.8729527, link: G('restaurant', 1547) },
      { name: '범환산꼼장어', category: '꼼장어', address: '경남 김해시 분성로302번길 7-1', tel: '055-333-2581', lat: 35.2323138, lng: 128.8795524, link: G('restaurant', 1791) },
      { name: '기장복국', category: '복국', address: '경남 김해시 분성로302번길 7-1 (서상동, 범환맨션)', tel: '055-333-7704', lat: 35.2323121, lng: 128.8795513, link: G('restaurant', 454) },
      { name: '김해축산농협 산들에 본점', address: '경남 김해시 분성로308번길 18 (서상동)', tel: '055-310-5720', lat: 35.2314266, lng: 128.8798218, link: G('restaurant', 793) },
      { name: '공원반점', category: '중식', address: '경남 김해시 봉황대안길 35', tel: '055-333-9676', lat: 35.2289439, lng: 128.8767781, link: G('restaurant', 1772) },
      { name: '씅카츠', category: '돈가스', address: '경남 김해시 봉황대길 57', tel: '055-902-5524', lat: 35.2296151, lng: 128.8796148, link: G('restaurant', 1766) },
      { name: '스시화', category: '초밥', address: '경남 김해시 김해대로2315번길 32 (봉황동) 1층', tel: '055-724-1007', lat: 35.2289493, lng: 128.879258, link: G('restaurant', 2136) },
      { name: '서상동 닭발골목', category: '음식 거리', address: '경남 김해시 가락로63번길 8-1 (서상동)', lat: 35.2322083, lng: 128.8808933, link: G('tourinfo', 825) },
      { name: '글로벌푸드타운', category: '음식 거리', address: '경남 김해시 가락로86번길 5-8 (서상동)', lat: 35.2344172, lng: 128.8821042, link: G('tourinfo', 513) },
      { name: '동상동칼국수타운', category: '음식 거리', address: '경남 김해시 구지로180번길 27-10', lat: 35.2360554, lng: 128.8833898, link: G('tourinfo', 697) },
      { name: '김해 뒷고기 거리', category: '음식 거리', address: '김해시 봉황동, 부원동 일원', lat: 35.2296611, lng: 128.8806044, link: G('tourinfo', 1045) },
    ],
    source: { label: '김해시 관광 정보', url: 'https://www.gimhae.go.kr/00954/01200/03787.web?amode=view&idx=367' },
  },

  // 예식 순서: 위에서부터 적은 순서대로 표시됩니다. time 은 'HH:MM' (모르면 빈칸 '' 으로 두면 시간 칸만 비어 보입니다).
  // 비어 있으면 '식순은 확정되는 대로 안내드리겠습니다.' 문구가 표시됩니다.
  // 예) { time: '12:00', title: '개식', description: '신랑·신부 입장' },
  // 미니 순서지 (예식 장소 및 시간 안내 바로 아래)
  ceremony: [
    {
      time: '12:00',
      title: '인사 및 주전부리 마당',
      lines: ['기와 지붕 아래 마련된', '전통차, 달콤한 한과와 함께', '전통놀이, 사물놀이, 길놀이를 즐겨주세요.'],
    },
    {
      time: '12:10',
      title: '모던전통혼례식',
      lines: ['대청마루 앞에서 펼쳐지는', '심플하지만 깊은 서약의 순간,', '하객 여러분의 목소리와 축배로 함께 완성해 주세요!'],
    },
    {
      time: '12:10 ~ 14:00',
      title: '잔치마당 한식 뷔페',
      lines: [
        '두 사람의 화목이 오래도록 이어지길',
        '바라는 마음을 담아',
        '전통 잔치국수를 준비했습니다.',
        '잔치의 흥을 더해줄',
        '구수한 막걸리 한 사발과',
        '정성껏 마련한 수육도 함께 준비했으니,',
        '맛있게 드시며',
        '잔치를 마음껏 즐겨주세요!',
      ],
    },
  ],

  accounts: {
    groom: [
      { relation: '신랑', holder: '최희재', bank: '카카오뱅크', number: '3333-01-4644757' },
      // 계좌 미정: bank/number 가 빈칸이면 이름만 보이고 복사 버튼이 비활성화됩니다.
      { relation: '신랑 아버지', holder: '최종현', bank: '', number: '' },
      { relation: '신랑 어머니', holder: '이영은', bank: '', number: '' },
    ],
    bride: [
      { relation: '신부', holder: '이혜진', bank: '', number: '' },
      { relation: '신부 아버지', holder: '이경식', bank: '', number: '' },
      { relation: '신부 어머니', holder: '이명자', bank: '', number: '' },
    ],
  },

  faq: [
    { question: '주차는 가능한가요?', answer: '예식장 전용 주차장은 없어 근처 공영·유료 주차장을 이용해 주셔야 합니다. 주차 공간이 넉넉하지 않으니, 가능하시면 셔틀버스나 대중교통을 이용해 주시면 감사하겠습니다. (교통편 안내 > 자가용에서 근처 주차장을 확인하실 수 있어요)' },
    { question: '식사는 어떤 형태인가요?', answer: '케이터링 서비스 형태로 제공될 예정입니다. 예식 전, 중, 후 언제든 이용하실 수 있습니다.' },
    { question: '예식 시간은 얼마나 걸리나요?', answer: `예식은 약 ${CEREMONY_MINUTES}분 정도 진행되며, 이후 기념 촬영과 식사가 이어집니다.` },
    { question: '화환을 보낼 수 있나요?', answer: '마음만 감사히 받겠습니다. 화환은 정중히 사양하오니 양해 부탁드립니다.' },
    { question: '아이와 함께 참석할 수 있나요?', answer: '물론입니다. 참석 여부 전달 시 동반 인원에 아이도 포함해 알려주시면 좌석과 식사를 준비하겠습니다.' },
    { question: '참석 여부를 변경할 수 있나요?', answer: '제출 직후 화면에서 바로 수정할 수 있습니다. 이후 변경은 신랑·신부에게 연락 부탁드립니다.' },
  ],

  ending: {
    photo: `${W}/ending.webp`,
    title: '감사합니다',
    lines: ['바쁘신 와중에도 저희의 시작을', '함께 축하해 주셔서 진심으로 감사드립니다.', '서로 아끼며 예쁘게 살겠습니다.'],
  },

  share: {
    title: '최희재 ♥ 이혜진 결혼합니다',
    description: '2027년 4월 17일 토요일 낮 12시 · 김해 한옥 체험관',
    image: 'og-image.jpg',
    siteUrl: '',
  },

  // 배경음악 미사용. 쓰려면 사용 권한이 확보된 음원으로 bgm: { src: 'music/bgm.mp3', title: '배경음악' } 을 추가하세요.

  rsvp: {
    maxCompanions: 5,
    deadlineText: '원활한 준비를 위해 2월 28일까지 알려주시면 감사하겠습니다.',
  },

  // false 로 바꾸면 해당 섹션 전체가 숨겨집니다.
  sections: {
    opening: true,
    invitation: true,
    profile: true,
    story: false,
    gallery: true,
    schedule: true,
    rsvp: true,
    location: true,
    transport: true,
    ceremony: true,
    // 식사 안내(메인 메뉴 슬라이드). 메뉴는 관리자(/admin/)에서 넣고, 하나도 없으면 자동으로 숨겨집니다.
    menu: true,
    account: true,
    guestbook: true,
    faq: true,
    ending: true,
  },

  // 시네마틱 장면 전환 문구 (비우면 문구 없이 장면만 전환)
  scenes: {
    courtyardCaption: '봄볕 드는 마당으로 모십니다',
    duskCaption: ['함께해 주신 오늘을 오래 기억하겠습니다.'],
  },

  // 전통 장식·시네마틱 장면 이미지 경로는 src/config/decoration.config.ts 에서 관리합니다.

  fallbackImage: 'images/fallback.svg',
};
