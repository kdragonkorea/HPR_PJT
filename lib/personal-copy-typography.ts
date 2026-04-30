/** 바텀시트 헤더·캐러셀 하단 ‘초개인화’ 카피에 공통 사용 */
export const personalCopyTitleClass =
  "text-lg font-bold leading-snug text-[var(--app-primary-text)]";

/** 본문 타이포만(상단 마진 없음) — 노트 핀 래퍼에 `mt-3`을 줄 때 사용 */
export const personalCopyBodyTextClass =
  "text-sm leading-relaxed text-[var(--app-secondary-text)]";

/** 타이틀 직후 본문(서브타이틀) — 타이틀과의 간격 포함 */
export const personalCopyBodyClass = `mt-3 ${personalCopyBodyTextClass}`;
