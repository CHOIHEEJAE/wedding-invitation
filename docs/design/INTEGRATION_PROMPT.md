# 기존 모바일 청첩장에 전통 장식 에셋 적용
기존 개발 프롬프트와 구현 기능은 유지한다. 첨부 ZIP의 public 폴더를 프로젝트 루트에 병합하고 reference/design-reference.png를 디자인 기준으로 삼는다. 실제 UI에는 시안 전체 이미지를 사용하지 않는다.

- public/images/decorations/manifest.json에 정의된 WebP 경로를 우선 사용하고 PNG 원본을 보존한다. 장식 경로를 decorationConfig 등 공통 설정에서 관리한다. 파일명만 동일하게 교체하면 적용되도록 한다.
- hanji-bg: 전체 청첩장 배경. 기본색 #F5F0E5, 이미지 로딩 실패 시에도 동일 계열 배경 유지. 반복 경계가 눈에 띄지 않도록 확인한다.
- plum-corner: 오프닝 및 초대글 모서리. 원본은 오른쪽 상단 방향이므로 필요한 경우 좌우 반전한다. 화면 너비의 약 35~55%.
- hanok-eaves: 오프닝 상단, 폭 60~100%. 등불이 이미 포함되어 있으므로 별도 등불 중복 사용을 피한다.
- lattice-tl/tr/bl/br: 카드 모서리에 각각 배치, 폭 40~70px. 전체 lattice-corners는 정사각형 장식에만 사용한다.
- maedeup-knot: 초대글 상단 또는 구분선, 폭 35~65px.
- lanterns: 엔딩 양측 또는 상단, 폭 70~110px. 야간 배경은 별도 이미지가 없으므로 CSS 남색 그라데이션을 사용한다.
- ink-footer: 오프닝 및 섹션 하단, 폭 100%. 텍스트와 겹치지 않게 배치한다.
- gold-frame: 고정 비율 커버 장식. 가변 높이 섹션에서는 왜곡 방지를 위해 개별 lattice 모서리와 CSS 선을 조합한다.

## 구현 규칙
React 및 기존 CSS 체계를 유지한다. 장식 레이어는 position:absolute, pointer-events:none, aria-hidden=true, alt=""로 구현한다. 부모는 position:relative 및 isolation:isolate를 사용하고 콘텐츠를 장식보다 위에 배치한다. 이미지 비율을 유지하고 필요한 경우에만 overflow:hidden을 적용한다. 지도, 참석 버튼, 모달 등의 기존 기능을 방해하지 않는다. 한 화면에 모든 장식을 반복하지 않는다. 320~480px 및 PC 중앙 정렬을 검증한다. prefers-reduced-motion을 지원하고 화면 밖 이미지는 지연 로딩한다. 실제 브라우저에서 가독성, 가로 넘침, 이미지 누락, 클릭 동작을 검사하고 빌드 및 타입 검사 결과를 보고한다.
