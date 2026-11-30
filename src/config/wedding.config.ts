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
 * ─────────────────────────────────────────────────────────────
 */

const W = 'images/wedding';

/** 예식 소요 시간(분). 캘린더 일정 길이와 FAQ 문구에 함께 쓰입니다. */
const CEREMONY_MINUTES = 30;

export const weddingConfig: WeddingConfig = {
  groom: {
    name: '최희재',
    englishName: 'Heejae',
    birthOrder: '장남',
    phone: '010-4312-3218',
    introduction: '묵묵히 곁을 지키는 사람.\n당신의 하루가 편안하도록 늘 곁에 있겠습니다.',
    photo: `${W}/groom.webp`,
    father: { name: '최종현', phone: '010-7672-7817' },
    mother: { name: '이영은', phone: '010-9877-3847' },
  },
  bride: {
    name: '이혜진',
    englishName: 'Hyejin',
    birthOrder: '장녀',
    phone: '010-5649-8801',
    introduction: '작은 일에도 웃음이 많은 사람.\n함께하는 모든 계절을 따뜻하게 채우겠습니다.',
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
    hall: '단독홀 (혜희당)',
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
    title: '혼례에 모십니다',
    subtitle: '請牒',
    buttonLabel: '초대장 열기',
  },

  invitation: {
    title: '초대의 글',
    lines: [
      '봄빛이 고운 날,',
      '서로의 마음을 하나로 엮어',
      '같은 길을 걸어가려 합니다.',
      '',
      '오랜 인연을 맺어 주신 고마운 분들을 모시고',
      '정갈한 혼례의 자리를 마련하였습니다.',
      '',
      '귀한 걸음으로 함께해 주시어',
      '두 사람의 첫걸음을 축복해 주시면',
      '더없는 기쁨으로 간직하겠습니다.',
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

  transport: {
    publicTransport: {
      enabled: true,
      blocks: [
        {
          title: '지하철',
          badges: [{ label: '3호선', color: '#EF7C1C' }],
          lines: ['경복궁역 4번 출구 → 도보 약 7분 (샘플)', '출구에서 직진 후 첫 번째 골목 우회전'],
        },
        {
          title: '버스',
          lines: ['샘플정류장 하차 (정류장 ID 00-000)', '간선 000, 000 / 지선 0000'],
        },
      ],
    },
    car: {
      enabled: true,
      blocks: [
        { title: '내비게이션', lines: ['"예원당 웨딩홀" 또는 도로명 주소로 검색'] },
        {
          title: '주차 안내',
          lines: ['웨딩홀 건물 지하 1~3층 주차장', '하객 2시간 무료 주차', '안내데스크에서 주차권을 받아 출차 시 제시해 주세요'],
        },
      ],
    },
    shuttle: {
      enabled: true,
      blocks: [
        { title: '탑승 장소', lines: ['경복궁역 4번 출구 앞 (샘플)'] },
        { title: '운행 시간', lines: ['11:30 ~ 14:30', '배차 간격 약 15분'] },
        { title: '예약', lines: ['별도 예약 없이 탑승 가능합니다'] },
      ],
    },
  },

  // 예식 순서: 위에서부터 적은 순서대로 표시됩니다. time 은 'HH:MM' (모르면 빈칸 '' 으로 두면 시간 칸만 비어 보입니다).
  // 비어 있으면 '식순은 확정되는 대로 안내드리겠습니다.' 문구가 표시됩니다.
  // 예) { time: '12:00', title: '개식', description: '신랑·신부 입장' },
  ceremony: [],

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
    { question: '주차는 가능한가요?', answer: '웨딩홀 건물 지하 주차장을 이용하실 수 있으며, 하객분들께는 2시간 무료 주차가 제공됩니다.' },
    { question: '식사는 어떤 형태인가요?', answer: '2층 연회장에서 한식 코스로 준비됩니다. 예식 종료 후 바로 이용하실 수 있습니다.' },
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
    account: true,
    guestbook: true,
    faq: true,
    ending: true,
  },

  // 시네마틱 장면 전환 문구 (비우면 문구 없이 장면만 전환)
  scenes: {
    courtyardCaption: '봄볕 드는 마당으로 모십니다',
    duskCaption: ['해가 기울고 등불이 켜지면', '고마운 마음을 전합니다'],
  },

  // 전통 장식·시네마틱 장면 이미지 경로는 src/config/decoration.config.ts 에서 관리합니다.

  fallbackImage: 'images/fallback.svg',
};
