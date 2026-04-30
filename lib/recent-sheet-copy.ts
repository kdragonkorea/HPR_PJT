import type { RecentCopyOption } from "@/lib/recent-copy-types";
import {
  getRecentGreetingForVisit,
  RECENT_VISIT_GREETING_FALLBACK,
  stripLegacyRecentSubtitlePrefix,
} from "@/lib/recent-greeting-messages";

const DEFAULT_COPY_TITLE = "홍*동님, 작년 다낭 여행 기억나세요?";
const DEFAULT_COPY_SUBTITLE =
  "나른한 오후시간 피곤하시죠? 작년 6월 가족 여행으로 다녀온 다낭 패키지, 다시 추천해드릴게요";

/** 세 번째 추천(협업 필터링) 서브타이틀 — 화면·기획 노트 공통 고정 문구. `{지역}`은 치환 변수 표기입니다. */
export const RECENT_THIRD_BLOCK_FIXED_SUBTITLE_BODY =
  "고객님이 가장 최근에 보신 {지역} 상품을 기반으로 유사한 상품들을 추천드립니다.";

/** 바텀시트 첫 블록 타이틀·본문(인사문은 호출부에서 앞에 붙임) */
export function getFirstRecommendBlockCopy(copy?: RecentCopyOption | null): {
  title: string;
  subtitleBody: string;
} {
  const title = copy?.title?.trim() || DEFAULT_COPY_TITLE;
  const subtitleBody = stripLegacyRecentSubtitlePrefix(
    copy?.subtitle?.trim() || DEFAULT_COPY_SUBTITLE,
  );
  return { title, subtitleBody };
}

export function buildSubtitleWithGreeting(
  greeting: string,
  subtitleBody: string,
): string {
  const g = greeting.trim();
  if (!g) return subtitleBody;
  return `${g} ${subtitleBody}`;
}

export function safeRecentGreeting(date: Date): string {
  try {
    return getRecentGreetingForVisit(date);
  } catch {
    return RECENT_VISIT_GREETING_FALLBACK;
  }
}
