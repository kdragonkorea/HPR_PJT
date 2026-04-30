/**
 * CSV `타이틀` 앞부분의 고객번호 호칭(`C…님,`)을 `고객명` 마스킹 값으로 바꿉니다.
 * @param customerName CSV `고객명` (예: 홍*동). 비어 있으면 원문 타이틀 유지.
 * @param csvTitle 원본 타이틀 필드
 */
export function buildPersonalizedTitle(
  customerName: string | undefined,
  csvTitle: string,
): string {
  const name = customerName?.trim();
  if (!name) return csvTitle;
  const rest = csvTitle.replace(/^C\d+님,\s*/, "").trimStart();
  return `${name}님, ${rest}`;
}
