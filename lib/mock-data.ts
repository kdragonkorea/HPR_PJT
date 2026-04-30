/** 최근 본 / 찜 타임라인 한 줄 상품 */
export type TravelHistoryItem = {
  id: string;
  /** 없으면 `travelImageUrlForId(id)` 로 여행지 랜덤 썸네일 */
  imageUrl?: string;
  category: string;
  /** 예: `출발일: 2026.05.05` 또는 지역(`기타큐슈`) — 표시 시 앞에 `· ` 붙음 */
  departureInner: string;
  title: string;
  /** 호텔 위치·해시태그 등 캡션 한 줄 (이미지 4번째 줄) */
  subtitleLine?: string;
  priceDisplay: string;
};

/** 타임라인 날짜 그룹 */
export type TimelineDayGroup = {
  /** 예: `2026.04.20` */
  dateLabel: string;
  items: TravelHistoryItem[];
};

export const recentTimelineMock: TimelineDayGroup[] = [
  {
    dateLabel: "2026.04.20",
    items: [
      {
        id: "1",
        category: "패키지",
        departureInner: "출발일: 2026.05.05",
        title:
          "다낭 5일 #멜리아 비치 리조트 #해변5성 #관광+휴양 #바나힐 테...",
        priceDisplay: "699,000원~",
      },
      {
        id: "2",
        category: "패키지",
        departureInner: "출발일: 2026.05.15",
        title:
          "다낭 5일 #크라운 플라자 #해변5성 #관광+휴양 #바나힐 테마파...",
        priceDisplay: "719,000원~",
      },
      {
        id: "3",
        category: "패키지",
        departureInner: "출발일: 2026.05.15",
        title:
          "[출발확정] 다낭 5일 #NO옵션 #크라운 플라자 시티센터 #월드체...",
        priceDisplay: "859,000원~",
      },
      {
        id: "4",
        category: "패키지",
        departureInner: "출발일: 2026.05.15",
        title:
          "[출발확정] 싱가포르 5일 #완전특가 #1일자유 #센토사루지 #슈퍼...",
        priceDisplay: "1,549,000원~",
      },
    ],
  },
  {
    dateLabel: "2026.04.15",
    items: [
      {
        id: "apr15-1",
        category: "패키지",
        departureInner: "출발일: 2026.06.21",
        title:
          "[출발확정] [NO 유류세 인상] [호텔업그레이드/선착순 10명한정...",
        priceDisplay: "489,000원~",
      },
    ],
  },
  {
    dateLabel: "2026.04.07",
    items: [
      {
        id: "apr7-1",
        category: "호텔",
        departureInner: "기타큐슈",
        title: "프리미어 호텔 모지코",
        subtitleLine: "기타큐슈시(모지)에 위치",
        // TODO: 확인 필요 — 스크린샷에 요금 미표시
        priceDisplay: "165,000원~",
      },
      {
        id: "apr7-2",
        category: "패키지",
        departureInner: "출발일: 2026.04.11",
        title: "[4월프로모션] 전남 여수 골프 2일",
        // TODO: 확인 필요 — 스크린샷에 요금 미표시
        priceDisplay: "259,000원~",
      },
    ],
  },
];

/** `ListSummaryBar` 등과 동기화할 전체 상품 수 */
export const recentTimelineMockCount = recentTimelineMock.reduce(
  (n, g) => n + g.items.length,
  0,
);
