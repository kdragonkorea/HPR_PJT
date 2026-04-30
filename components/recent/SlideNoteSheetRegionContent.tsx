"use client";

import { type ReactNode } from "react";
import {
  SLIDE_NOTE_PANEL_BADGE,
  SLIDE_NOTE_PANEL_DISCLOSURE_SUMMARY,
  SLIDE_NOTE_PANEL_H2,
  SLIDE_NOTE_PANEL_H3,
  SLIDE_NOTE_PANEL_LEAD,
  SLIDE_NOTE_PANEL_ROOT,
  SLIDE_NOTE_PANEL_TITLE_ROW,
  SLIDE_NOTE_PANEL_UL,
} from "@/lib/recent-slide-note-panel-layout";
import { NOTE3_TITLE_PROMPT_EXAMPLE_MD } from "@/lib/note3-title-prompt-example-md";
import { GREETING_MESSAGES_STRUCTURE_PREVIEW_JSON } from "@/lib/recent-greeting-messages-structure-preview";

/**
 * 바텀시트 확장 스크롤 내 UI 구역(도형 3~11번)과 동일 번호의 우측 기획 노트.
 * 제목은 ‘첫/두/세 번째 추천’ 타이틀·설명·캐러셀 순으로 정렬합니다.
 * 좌측 실제 UI/UX는 변경하지 않고, 설명만 매핑합니다.
 */
const SHEET_REGION_COPY: Record<
  number,
  { title: string; body: string }
> = {
  3: {
    title: "첫번째 추천 타이틀",
    body: "",
  },
  4: {
    title: "첫번째 추천 설명",
    body: "",
  },
  5: {
    title: "첫 번째 가로 상품 캐러셀",
    body: "",
  },
  6: {
    title: "두번째 추천 타이틀",
    body: "",
  },
  7: {
    title: "두번째 추천 설명",
    body: "",
  },
  8: {
    title: "두 번째 가로 상품 캐러셀",
    body: "",
  },
  9: {
    title: "세번째 추천 타이틀",
    body: "",
  },
  10: {
    title: "세번째 추천 설명",
    body: "",
  },
  11: {
    title: "세 번째 가로 상품 캐러셀",
    body: "",
  },
};

const USER_TYPE_HEADERS = [
  "여행 경험자",
  "여행 탐색자",
  "신규 가입자",
  "비회원 탐색자",
  "첫 방문자",
] as const;

/** 열헤더「여행 경험자」호버 툴팁 — 홈 사용자 정의 표 설명과 동일 */
const EXPERIENCED_TRAVELER_HEADER_TOOLTIP =
  "하나투어 여행을 예약 후 여행을 다녀온 경험이 있는 로그인 사용자";

const RECOMMENDATION_MATRIX_ROWS: { rowLabel: string; cells: string[] }[] = [
  {
    rowLabel: "첫번째 추천",
    cells: ["예약기반", "콘텐츠 기반", "시즌기반", "콘텐츠 기반", "시즌기반"],
  },
  {
    rowLabel: "두번째 추천",
    cells: ["초개인화", "초개인화", "", "협업 필터링", ""],
  },
  {
    rowLabel: "세번째 추천",
    cells: ["협업 필터링", "협업 필터링", "", "시즌기반", ""],
  },
];

/** ‘여행 경험자’ 열 강조용 — 노트 3~5: 첫번째·예약기반, 6~8: 두번째·초개인화, 9~11: 세번째·협업 필터링 */
const experiencedTravelerColClass =
  "border-l border-r border-[color:var(--app-accent)]/25 bg-[color:rgba(94,53,177,0.1)] font-semibold text-[color:var(--app-accent)]";

/** 노트 3~5: 여행 경험자 열 중 강조 제외할 본문 셀 */
function isExperiencedTravelerColumnMuted(
  rowIndex: number,
  colIndex: number,
  cell: string,
): boolean {
  if (colIndex !== 0) return false;
  const t = cell.trim();
  return (
    (rowIndex === 1 && t === "초개인화") ||
    (rowIndex === 2 && t === "협업 필터링")
  );
}

type MatrixHighlightMode = "firstBlock" | "secondBlock" | "thirdBlock";

function SheetRegionUserMatrixTable({
  highlightMode,
}: {
  /** 3~5: 첫·예약기반, 6~8: 두·초개인화, 9~11: 세·협업 필터링(여행 경험자 열) */
  highlightMode: MatrixHighlightMode;
}) {
  const firstRowKey = RECOMMENDATION_MATRIX_ROWS[0]?.rowLabel;
  const secondRowKey = RECOMMENDATION_MATRIX_ROWS[1]?.rowLabel;
  const thirdRowKey = RECOMMENDATION_MATRIX_ROWS[2]?.rowLabel;

  return (
    <div className="min-w-0">
      <h3 className={`${SLIDE_NOTE_PANEL_H3} mb-2`}>사용자별 추천</h3>
      <div className="min-w-0 rounded-lg border border-neutral-200/90 bg-white shadow-sm">
        <div className="min-w-0 overflow-x-auto rounded-lg">
          <table className="w-full min-w-[32rem] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-neutral-200/80 bg-neutral-50/90">
              <th
                scope="col"
                className="whitespace-nowrap px-2 py-2 font-semibold text-neutral-900 sm:px-3"
              >
                위치
              </th>
            {USER_TYPE_HEADERS.map((label, i) => {
              const isExperiencedTraveler = label === "여행 경험자";
              return (
                <th
                  key={label}
                  scope="col"
                  className={`whitespace-nowrap px-2 py-2 sm:px-3 ${
                    i === 0
                      ? `${experiencedTravelerColClass} overflow-visible`
                      : "font-semibold text-neutral-900"
                  }`}
                >
                  {isExperiencedTraveler ? (
                    <span className="inline-flex items-center gap-1">
                      <span>여행 경험자</span>
                      <span className="relative inline-block shrink-0 translate-y-px">
                        <button
                          type="button"
                          tabIndex={0}
                          aria-label={`여행 경험자 정의: ${EXPERIENCED_TRAVELER_HEADER_TOOLTIP}`}
                          className="peer inline-flex h-[18px] w-[18px] cursor-help items-center justify-center rounded-full border border-[color:var(--app-accent)]/45 bg-white text-[11px] font-bold leading-none text-[color:var(--app-accent)] shadow-sm hover:border-[color:var(--app-accent)]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--app-accent)]"
                        >
                          ?
                        </button>
                        <span
                          role="tooltip"
                          aria-hidden
                          className="pointer-events-none absolute left-full top-1/2 z-[50] ml-2 block w-[min(18rem,calc(100vw-2.5rem))] -translate-y-1/2 whitespace-normal break-keep rounded-md border border-neutral-700/30 bg-neutral-900 px-2.5 py-2 text-left text-[11px] font-normal leading-relaxed text-white shadow-xl opacity-0 transition-opacity duration-150 peer-hover:opacity-100 peer-focus-visible:opacity-100"
                        >
                          {EXPERIENCED_TRAVELER_HEADER_TOOLTIP}
                        </span>
                      </span>
                    </span>
                  ) : (
                    label
                  )}
                </th>
              );
            })}
            </tr>
          </thead>
          <tbody className="text-neutral-800">
          {RECOMMENDATION_MATRIX_ROWS.map((row, rowIndex) => (
            <tr
              key={row.rowLabel}
              className="border-b border-neutral-100 last:border-b-0"
            >
              <th
                scope="row"
                className={`whitespace-nowrap px-2 py-2 sm:px-3 ${
                  (highlightMode === "firstBlock"
                    ? row.rowLabel === firstRowKey
                    : highlightMode === "secondBlock"
                      ? row.rowLabel === secondRowKey
                      : row.rowLabel === thirdRowKey)
                    ? experiencedTravelerColClass
                    : "bg-neutral-50/50 font-medium text-neutral-800"
                }`}
              >
                {row.rowLabel}
              </th>
              {row.cells.map((cell, i) => {
                const experiencedCol =
                  highlightMode === "firstBlock"
                    ? i === 0 &&
                      !isExperiencedTravelerColumnMuted(rowIndex, i, cell)
                    : highlightMode === "secondBlock"
                      ? row.rowLabel === secondRowKey &&
                        i === 0 &&
                        cell.trim() === "초개인화"
                      : row.rowLabel === thirdRowKey &&
                        i === 0 &&
                        cell.trim() === "협업 필터링";
                return (
                  <td
                    key={`${row.rowLabel}-${i}`}
                    className={`px-2 py-2 sm:px-3 ${
                      experiencedCol ? experiencedTravelerColClass : ""
                    }`}
                  >
                    {cell.trim() ? (
                      cell
                    ) : (
                      <span className="text-neutral-400" aria-label="해당 없음">
                        —
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
        </div>
      </div>
    </div>
  );
}

/** 노트 7 — 두번째 추천 서브타이틀 정책(초개인화·직전 로그 맥락) */
const SUBTITLE_POLICY_ITEMS_LEGACY: { label: string; body: ReactNode }[] = [
  {
    label: "목적",
    body: "최근 취향 및 관심사를 설명하는 역할",
  },
  {
    label: "길이",
    body: "기존 초개인화 페르소나 메시지와 동일한 80자 내외입니다.",
  },
  {
    label: "데이터 로그",
    body: "초개인화추천 Phase1 동일 기준",
  },
  {
    label: "데이터 갱신",
    body:
      "사용자가 방문 후 로그인 시점을 기준으로 직전 로그들을 바탕으로 갱신",
  },
  {
    label: "표현력",
    body: "부드러운 안내형 문장",
  },
  {
    label: "예시1",
    body: (
      <>
        11개월 전 친구들과 함께한 백두산 여행은 어떠셨나요? 다시 찾아주신
        백두산에서 성인 여덟 분과 함께 합리적인 패키지 여행을 즐겨보세요.
      </>
    ),
  },
  {
    label: "예시2",
    body: (
      <>
        11개월 전 가족과 함께한 코타키나발루 여행은 어떠셨나요? 다시 찾아주신
        코타키나발루에서 합리적인 3박 패키지로 소중한 추억을 이어가세요.
      </>
    ),
  },
];

/** 노트 4 — 첫번째 추천 서브타이틀 정책(예약기반) */
const SUBTITLE_POLICY_ITEMS_NOTE_4: { label: string; body: ReactNode }[] = [
  {
    label: "",
    body: "서브타이틀의 앞부분 인사말은 저장된 문구에서 자동으로 적용됩니다.",
  },
  {
    label: "",
    body: "AI는 인사말을 제외하고, 과거 예약 이력을 바탕으로 한 안내 문장만 작성합니다.",
  },
  {
    label: "",
    body: "최근 1년 안에 실제로 다녀온 패키지 여행 이력만 활용합니다.",
  },
  {
    label: "",
    body: "이전 여행 시점, 지역, 동행 유형, 숙박일수 등을 자연스럽게 언급합니다.",
  },
  {
    label: "",
    body: "취소된 예약, 아직 다녀오지 않은 여행, 확인되지 않은 정보는 사용하지 않습니다.",
  },
];

/** 노트 10 — 세번째 추천 서브타이틀 정책 */
const SUBTITLE_POLICY_ITEMS_NOTE_10: { label: string; body: ReactNode }[] = [
  {
    label: "목적",
    body: "사용자의 현재 관심사를 해석·설명하고 추천 맥락을 강화",
  },
  {
    label: "길이",
    body: "약 100자 내외",
  },
  {
    label: "데이터 기준",
    body: "최근 본 상품(클릭 로그) 기반",
  },
  {
    label: "데이터 특성",
    body: "최신 행동 반영을 위한 실시간 데이터 활용",
  },
  {
    label: "생성 방식",
    body: "최근 본 최대 3개 상품의 주요 속성을 LLM으로 자연스럽게 요약",
  },
  {
    label: "데이터 갱신",
    body: "사용자 행동 발생 시 실시간 갱신",
  },
  {
    label: "표현 원칙",
    body: "부드러운 안내형 문장 사용",
  },
  {
    label: "표현 원칙",
    body: "단정적 표현 대신 완곡한 표현 사용 (예: ~선호하시는 것 같아요)",
  },
  {
    label: "표현 원칙",
    body: "지역, 가격대, 테마 등 핵심 관심사 중심으로 구성",
  },
  {
    label: "표현 원칙",
    body: "과도한 마케팅/광고 톤 지양",
  },
  {
    label: "예시",
    body: "최근 도심 접근성과 가성비 숙소를 중심으로 보셔서 비슷한 상품을 추천드려요",
  },
  {
    label: "예시",
    body: "자연 경관과 휴식을 고려한 여행을 주로 보셔서 여유로운 상품을 모아봤어요",
  },
];

function SubtitlePolicyBody({
  items,
  plainBullets = false,
}: {
  items: readonly { label: string; body: ReactNode }[];
  /** true면 라벨 없이 본문만 한 줄 불릿(노트 4 서브타이틀 정책 등) */
  plainBullets?: boolean;
}) {
  const labelClass = "font-semibold text-neutral-900";

  return (
    <ul className={SLIDE_NOTE_PANEL_UL}>
      {items.map((row, index) => (
        <li key={`subtitle-policy-${index}`} className="m-0">
          {plainBullets || !row.label.trim() ? (
            row.body
          ) : (
            <>
              <span className={labelClass}>{row.label}:</span> {row.body}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

const TITLE_POLICY_ITEMS: { label: string; body: ReactNode }[] = [
  {
    label: "목적",
    body: "사용자의 직전 행동을 상기시켜 관심 재점화",
  },
  {
    label: "구성 방식",
    body: "시간 + 행동 + 대상",
  },
  {
    label: "데이터 기준",
    body: "방문 직전 행동 로그 (검색/클릭 우선)",
  },
  {
    label: "표현 원칙",
    body: "25자 이내, 직관적 문장, 자연스러운 대화형 톤, 느낌표 1회 허용",
  },
  {
    label: "예시",
    body: (
      <>
        &ldquo;어제 오사카 호텔을 보셨네요!&rdquo;, &ldquo;3일 전 제주 여행을
        찾으셨군요!&rdquo;
      </>
    ),
  },
];

/** 노트 3 — 첫번째 추천(예약기반) 타이틀 정책 */
const TITLE_POLICY_ITEMS_NOTE_3: { label: string; body: ReactNode }[] = [
  {
    label: "",
    body: "고객 이름을 포함해 짧고 친근한 한 줄 문장으로 작성합니다.",
  },
  {
    label: "",
    body: "최근 1년 안에 다녀온 여행 경험을 자연스럽게 떠올리게 합니다.",
  },
  {
    label: "",
    body: "목적지, 여행 테마, 재방문 느낌 중 하나 이상을 담습니다.",
  },
  {
    label: "",
    body: "전체 길이는 25자 이내로 간결하게 작성합니다.",
  },
  {
    label: "",
    body: "느낌표는 최대 1번만 사용하고 과장된 표현은 피합니다.",
  },
];

function TitlePolicyBody({
  items = TITLE_POLICY_ITEMS,
  plainBullets = false,
}: {
  items?: readonly { label: string; body: ReactNode }[];
  /** true면 라벨 없이 본문만 한 줄 불릿(노트 3 타이틀 정책 등) */
  plainBullets?: boolean;
}) {
  const labelClass = "font-semibold text-neutral-900";

  return (
    <ul className={SLIDE_NOTE_PANEL_UL}>
      {items.map((row, index) => (
        <li key={`title-policy-${index}`} className="m-0">
          {plainBullets || !row.label.trim() ? (
            row.body
          ) : (
            <>
              <span className={labelClass}>{row.label}:</span> {row.body}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

/** 타이틀 정책 — 「프롬프트 예시」에서 펼쳐 보는 마크다운 원문 */
const TITLE_PROMPT_EXAMPLE_MD = `---

# 프롬프트
[목표]
사용자의 최근 행동 로그(실시간이 아닌 방문 직전 로그)를 기반으로
관심사를 환기시키는 "타이틀(25자 이내)"과 "서브타이틀(80자 이내)" 생성

[입력 데이터]
- last_action_type: (search | click | view)
- last_action_keyword: (예: 오사카, 도쿄, 제주도 등)
- last_action_product: (예: 오사카 00 호텔, 제주 렌터카 등, 없을 수 있음)
- last_action_time: (방금 전 | 오늘 | 어제 | n일 전)
- interest_profile: 사용자 관심사 요약 문장 (최대 80자)

[출력 형식]
- title: 25자 이내
- subtitle: 80자 이내

[생성 규칙]

1. 타이틀 생성 규칙
- 반드시 "시간 + 행동 + 대상" 구조로 생성
- 말투는 친근하지만 과하지 않게
- 느낌표 1개까지 허용
- 예시 패턴:
  - "{시간} {키워드}를 검색하셨네요!"
  - "{시간} {상품명}을 살펴보셨어요!"
  - "{시간} {지역} 여행을 찾아보셨군요!"

- 우선순위
  1) 상품 클릭 → 상품명 사용
  2) 검색 → 키워드 사용
  3) 기타 → 카테고리/지역 사용

2. 서브타이틀 생성 규칙
- interest_profile을 자연스럽게 풀어서 표현
- 추천/유도 문장 포함
- 부드러운 안내 톤 유지
- 과장/광고성 표현 금지

- 예시 패턴:
  - "{관심사 요약}을 좋아하시는 고객님께 맞는 여행을 추천드릴게요"
  - "{관심사 요약} 스타일의 상품을 모아봤어요"

3. 공통 제약
- 타이틀: 25자 이내
- 서브타이틀: 80자 이내
- 중복 표현 금지
- 자연스러운 한국어 문장

[출력 예시]

title: 어제 오사카 호텔을 보셨네요!
subtitle: 도심 접근성과 가성비 숙소를 선호하셔서 맞는 상품을 추천드릴게요

title: 3일 전 제주 여행을 찾으셨군요!
subtitle: 자연경관과 휴식을 중요하게 생각하셔서 여유로운 여행지를 모아봤어요`;

/** 타이틀·서브타이틀 정책 공통 — 「프롬프트 예시」 접기 */
function PromptExampleDisclosure({ markdown }: { markdown: string }) {
  return (
    <details className="mt-3 min-w-0">
      <summary
        className={`list-none cursor-pointer select-none rounded-md py-0.5 text-left outline-none transition-colors hover:bg-neutral-50/90 focus-visible:ring-2 focus-visible:ring-[color:var(--app-accent)]/35 focus-visible:ring-offset-1 [&::-webkit-details-marker]:hidden ${SLIDE_NOTE_PANEL_DISCLOSURE_SUMMARY} text-[color:var(--app-accent)] underline decoration-[color:var(--app-accent)]/45 underline-offset-2`}
      >
        프롬프트 예시
      </summary>
      <pre
        className="mt-2 max-h-[min(26rem,70vh)] overflow-auto rounded-md border border-neutral-200/90 bg-neutral-950 p-3 text-left text-[11px] font-mono leading-relaxed text-neutral-100 shadow-inner [tab-size:2] sm:text-xs"
        tabIndex={0}
      >
        {markdown}
      </pre>
    </details>
  );
}

/** 노트 4 — `recent-greeting-messages.json` 구조 요약(JSON 코드블록) */
function GreetingMessagesExampleDisclosure() {
  return (
    <details className="mt-3 min-w-0">
      <summary
        className={`list-none cursor-pointer select-none rounded-md py-0.5 text-left outline-none transition-colors hover:bg-neutral-50/90 focus-visible:ring-2 focus-visible:ring-[color:var(--app-accent)]/35 focus-visible:ring-offset-1 [&::-webkit-details-marker]:hidden ${SLIDE_NOTE_PANEL_DISCLOSURE_SUMMARY} text-[color:var(--app-accent)] underline decoration-[color:var(--app-accent)]/45 underline-offset-2`}
      >
        인사말 예시
      </summary>
      <pre
        className="mt-2 max-h-[min(26rem,70vh)] overflow-auto rounded-md border border-neutral-200/90 bg-neutral-950 p-3 text-left text-[11px] font-mono leading-relaxed text-neutral-100 shadow-inner [tab-size:2] sm:text-xs"
        tabIndex={0}
      >
        <code className="text-inherit">{GREETING_MESSAGES_STRUCTURE_PREVIEW_JSON}</code>
      </pre>
    </details>
  );
}

function TitlePolicyPromptDisclosure({
  slideNoteNumber,
}: {
  slideNoteNumber: number;
}) {
  const md =
    slideNoteNumber === 3
      ? NOTE3_TITLE_PROMPT_EXAMPLE_MD
      : TITLE_PROMPT_EXAMPLE_MD;

  return <PromptExampleDisclosure markdown={md} />;
}

function CollapsibleBullets({
  summaryClassName,
  label,
  children,
}: {
  summaryClassName?: string;
  label: string;
  children: ReactNode;
}) {
  const summaryBase =
    "list-none cursor-pointer select-none rounded-md py-0.5 text-left outline-none transition-colors hover:bg-neutral-50/90 focus-visible:ring-2 focus-visible:ring-[color:var(--app-accent)]/35 focus-visible:ring-offset-1 [&::-webkit-details-marker]:hidden";
  return (
    <details className="min-w-0">
      <summary
        className={`${summaryBase} ${summaryClassName ?? SLIDE_NOTE_PANEL_DISCLOSURE_SUMMARY}`}
      >
        {label}
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

function Note3TravelerBullets({
  policySection,
  slideNoteNumber,
}: {
  /** 노트 3·6·9: 타이틀 정책, 노트 4·7·10: 서브타이틀 정책, 노트 5·8·11: 상품 정책(제목만) */
  policySection: "title" | "subtitle";
  slideNoteNumber: number;
}) {
  const listClass = SLIDE_NOTE_PANEL_UL;

  let firstRecLabel: string;
  let firstRecBody: ReactNode;
  if (slideNoteNumber >= 3 && slideNoteNumber <= 5) {
    firstRecLabel = "예약기반";
    firstRecBody = (
      <>
        기획의도: 사용자의 최근 1년 내 예약 및 여행 완료 데이터를 기반으로 과거 여행
        경험을 상기시키고, 유사한 여행 니즈를 재자극하기 위한 추천입니다.
      </>
    );
  } else if (slideNoteNumber >= 6 && slideNoteNumber <= 8) {
    firstRecLabel = "초개인화";
    firstRecBody =
      "Phase1 초개인화추천과 동일한 구조이지만, 데이터 갱신 기준이 실시간이 아니라 로그인한 시점을 기준으로 직전 로그들을 대상으로 합니다.";
  } else {
    firstRecLabel = "협업 필터링";
    firstRecBody = (
      <>
        협업 필터링은 로그인/비로그인 관계없이 사용자가 클릭한 상품들을
        바탕으로 유사도 기반으로 랭킹화하여 추천합니다. (검색홈 추천 방식)
      </>
    );
  }

  return (
    <div className="mt-3 flex flex-col gap-3">
      <CollapsibleBullets label={firstRecLabel}>
        <ul className={listClass}>
          <li>{firstRecBody}</li>
        </ul>
      </CollapsibleBullets>
      {slideNoteNumber >= 3 && slideNoteNumber <= 5 ? (
        <CollapsibleBullets label="추천대상">
          <ul className={listClass}>
            <li>예약기간: 최근 1년 이내</li>
            <li>
              상품속성: 패키지 한정 (호텔, 투어/입장권, 항공은 순차적 추가 예정)
            </li>
            <li>취소여부: 예약 취소 제외</li>
            <li>출발일자: 사용자 방문 시점 기준 출발일 +1일 경과</li>
            <li>
              예약경로는 DCM, MDA, DCP 뿐만 아니라 PPP, CBP, CBM 등을 모두
              포함합니다. (사용자 기준 여행 경험 중시)
            </li>
          </ul>
        </CollapsibleBullets>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-neutral-200/80 pt-3">
        {policySection === "title" ? (
          slideNoteNumber === 9 ? (
            <>
              <h3 className={SLIDE_NOTE_PANEL_H3}>타이틀 정책</h3>
              <ul className={SLIDE_NOTE_PANEL_UL}>
                <li>최근 본 상품과 비슷한 상품이에요.</li>
              </ul>
            </>
          ) : (
            <>
              <h3 className={SLIDE_NOTE_PANEL_H3}>타이틀 정책</h3>
              <TitlePolicyBody
                items={
                  slideNoteNumber === 3
                    ? TITLE_POLICY_ITEMS_NOTE_3
                    : TITLE_POLICY_ITEMS
                }
                plainBullets={slideNoteNumber === 3}
              />
              <TitlePolicyPromptDisclosure slideNoteNumber={slideNoteNumber} />
            </>
          )
        ) : slideNoteNumber === 5 || slideNoteNumber === 8 || slideNoteNumber === 11 ? (
          <h3 className={SLIDE_NOTE_PANEL_H3}>상품 정책</h3>
        ) : (
          <>
            <h3 className={SLIDE_NOTE_PANEL_H3}>서브타이틀 정책</h3>
            <SubtitlePolicyBody
              items={
                slideNoteNumber === 10
                  ? SUBTITLE_POLICY_ITEMS_NOTE_10
                  : slideNoteNumber === 4
                    ? SUBTITLE_POLICY_ITEMS_NOTE_4
                    : SUBTITLE_POLICY_ITEMS_LEGACY
              }
              plainBullets={slideNoteNumber === 4}
            />
            {slideNoteNumber === 4 ? (
              <>
                <PromptExampleDisclosure
                  markdown={NOTE3_TITLE_PROMPT_EXAMPLE_MD}
                />
                <GreetingMessagesExampleDisclosure />
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

type SlideNoteSheetRegionContentProps = {
  /** 슬라이드 도형에 표기되는 번호(3~11) */
  displayNumber: number;
};

export function SlideNoteSheetRegionContent({
  displayNumber,
}: SlideNoteSheetRegionContentProps) {
  const meta = SHEET_REGION_COPY[displayNumber];
  if (!meta) return null;

  const showBody = Boolean(meta.body.trim());
  const showMatrixAndTravelerBullets =
    displayNumber >= 3 && displayNumber <= 11;

  return (
    <div className={SLIDE_NOTE_PANEL_ROOT}>
      <div className={SLIDE_NOTE_PANEL_TITLE_ROW}>
        <span className={SLIDE_NOTE_PANEL_BADGE} aria-hidden>
          {displayNumber}
        </span>
        <h2 className={SLIDE_NOTE_PANEL_H2}>
          {meta.title}
          <span className="sr-only">(슬라이드 노트 {displayNumber}번)</span>
        </h2>
      </div>
      {showBody ? (
        <p className={SLIDE_NOTE_PANEL_LEAD}>{meta.body}</p>
      ) : null}
      {showMatrixAndTravelerBullets ? (
        <SheetRegionUserMatrixTable
          highlightMode={
            displayNumber >= 9 && displayNumber <= 11
              ? "thirdBlock"
              : displayNumber >= 6 && displayNumber <= 8
                ? "secondBlock"
                : "firstBlock"
          }
        />
      ) : null}
      {showMatrixAndTravelerBullets ? (
        <Note3TravelerBullets
          policySection={
            displayNumber === 3 || displayNumber === 6 || displayNumber === 9
              ? "title"
              : "subtitle"
          }
          slideNoteNumber={displayNumber}
        />
      ) : null}
    </div>
  );
}
