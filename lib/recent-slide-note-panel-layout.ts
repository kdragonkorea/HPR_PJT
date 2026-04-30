/**
 * 공통 스타일 — #recent-slide-note-panel 안 슬라이드 노트 1~11 본문
 * 상단 제목은 h2, 그 아래 섹션 제목은 h3, 상세는 불릿 목록(::before)으로 통일합니다.
 */

export const SLIDE_NOTE_PANEL_ROOT =
  "flex min-h-0 flex-col gap-3 text-sm font-normal leading-relaxed text-neutral-800";

/** 번호 뱃지(원형) */
export const SLIDE_NOTE_PANEL_BADGE =
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-[10px] font-semibold tabular-nums leading-none text-neutral-800 shadow-sm";

/** 뱃지 + 제목 한 줄 */
export const SLIDE_NOTE_PANEL_TITLE_ROW = "flex min-w-0 items-start gap-2.5";

/** 패널 최상위 제목 (h2) */
export const SLIDE_NOTE_PANEL_H2 =
  "m-0 min-w-0 flex-1 text-base font-semibold leading-snug tracking-tight text-neutral-900";

/** 섹션 제목 (h3) */
export const SLIDE_NOTE_PANEL_H3 =
  "m-0 text-sm font-semibold leading-snug text-neutral-900";

/** 상단에서 첫 구역 구분선이 필요한 h3 */
export const SLIDE_NOTE_PANEL_H3_DIVIDED =
  "m-0 mt-1 border-t border-neutral-200/80 pt-3 text-sm font-semibold leading-snug text-neutral-900";

/** 본문·리드 문단 */
export const SLIDE_NOTE_PANEL_LEAD =
  "m-0 text-sm leading-relaxed text-neutral-700";

/**
 * 정책·근거 등 상세 불렛 목록
 * 네이티브 `list-disc`는 `li` 안에 블록·중첩 `ul`이 있을 때 마커가 사라지거나
 * 한 줄로 붙어 보이는 경우가 있어, `::before`로 고정 불릿을 그립니다.
 * (스크롤 영역·1~11번 패널 공통)
 */
const SLIDE_NOTE_PANEL_UL_LI_BULLET =
  "[&>li]:relative [&>li]:list-none [&>li]:pl-5 [&>li]:before:pointer-events-none [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:top-[0.5em] [&>li]:before:text-sm [&>li]:before:leading-none [&>li]:before:text-neutral-400 [&>li]:before:content-['•']";

export const SLIDE_NOTE_PANEL_UL =
  `m-0 list-none space-y-2 pl-0 text-sm leading-relaxed text-neutral-700 ${SLIDE_NOTE_PANEL_UL_LI_BULLET}`;

/** 상위 불렛 항목 직하위 상세(한 단계 들여쓰기) */
const SLIDE_NOTE_PANEL_UL_NESTED_LI_BULLET =
  "[&>li]:relative [&>li]:list-none [&>li]:pl-4 [&>li]:before:pointer-events-none [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:top-[0.48em] [&>li]:before:text-[13px] [&>li]:before:leading-none [&>li]:before:text-neutral-400 [&>li]:before:content-['•']";

export const SLIDE_NOTE_PANEL_UL_NESTED =
  `m-0 mt-1.5 list-none space-y-1 border-none pl-0 text-[13px] leading-relaxed text-neutral-600 ${SLIDE_NOTE_PANEL_UL_NESTED_LI_BULLET}`;

/** details summary — 시각적으로 h3과 동일 계층 */
export const SLIDE_NOTE_PANEL_DISCLOSURE_SUMMARY =
  "m-0 text-sm font-semibold text-neutral-900";
