import raw from "@/data/config/recent-greeting-messages.json";

export type RecentGreetingDayKind = "weekday" | "weekend";

const SEOUL = "Asia/Seoul";

type SlotBlock = { sentences: string[] };

type HolidayEntry = {
  name?: string;
  type?: string;
  sentences: string[];
};

type GreetingFile = {
  meta: Record<string, unknown>;
  timeSlots?: Record<string, Record<string, string>>;
  weekday: Record<string, SlotBlock>;
  weekend: Record<string, SlotBlock>;
  holidays2026: Record<string, HolidayEntry | undefined>;
  fallback: { sentences: string[] };
};

const data = raw as GreetingFile;

function partValue(
  parts: Intl.DateTimeFormatPart[],
  t: Intl.DateTimeFormatPartTypes,
): string {
  return parts.find((p) => p.type === t)?.value ?? "";
}

/** 서울 달력 기준 `YYYY-MM-DD`. */
export function seoulDateKey(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SEOUL,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = partValue(parts, "year");
  const mo = partValue(parts, "month");
  const da = partValue(parts, "day");
  return `${y}-${mo}-${da}`;
}

/** 서울 시각 기준 자정부터의 분 (0–1439). */
function seoulMinutesSinceMidnight(d: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SEOUL,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(d);
  const h = Number(partValue(parts, "hour"));
  const m = Number(partValue(parts, "minute"));
  const total = h * 60 + m;
  if (!Number.isFinite(total)) return 12 * 60;
  return Math.min(1439, Math.max(0, total));
}

/** 서울 달력 요일. 0=일 … 6=토 */
function seoulDayOfWeek(d: Date): number {
  const key = seoulDateKey(d);
  return new Date(`${key}T12:00:00+09:00`).getDay();
}

/** 토·일(서울 달력)만 주말. 공휴일 여부는 `getRecentGreetingForVisit`에서 별도 처리. */
export function getRecentGreetingDayKind(at: Date): RecentGreetingDayKind {
  const dow = seoulDayOfWeek(at);
  return dow === 0 || dow === 6 ? "weekend" : "weekday";
}

type WeekdaySlot =
  | "dawn"
  | "morning"
  | "midMorning"
  | "lunch"
  | "afternoon"
  | "lateAfternoon"
  | "evening"
  | "night";

type WeekendSlot =
  | "dawn"
  | "morning"
  | "midday"
  | "afternoon"
  | "evening"
  | "night";

function weekdaySlotSeoul(m: number): WeekdaySlot {
  if (m <= 5 * 60 + 59) return "dawn";
  if (m <= 8 * 60 + 59) return "morning";
  if (m <= 10 * 60 + 59) return "midMorning";
  if (m <= 13 * 60 + 59) return "lunch";
  if (m <= 16 * 60 + 59) return "afternoon";
  if (m <= 18 * 60 + 59) return "lateAfternoon";
  if (m <= 21 * 60 + 59) return "evening";
  return "night";
}

function weekendSlotSeoul(m: number): WeekendSlot {
  if (m <= 5 * 60 + 59) return "dawn";
  if (m <= 10 * 60 + 59) return "morning";
  if (m <= 13 * 60 + 59) return "midday";
  if (m <= 17 * 60 + 59) return "afternoon";
  if (m <= 21 * 60 + 59) return "evening";
  return "night";
}

function pickRandom<T>(items: T[]): T {
  if (items.length === 0) {
    throw new Error("recent-greeting-messages: empty candidates");
  }
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const u = new Uint32Array(1);
    crypto.getRandomValues(u);
    return items[u[0]! % items.length]!;
  }
  const i = Math.floor(Math.random() * items.length);
  return items[i]!;
}

function sentencesOrEmpty(block: SlotBlock | undefined): string[] {
  return block?.sentences?.filter((s) => s.trim().length > 0) ?? [];
}

export const RECENT_VISIT_GREETING_FALLBACK = "편안하게 둘러보세요";

/** `data/output/outputdata.csv` 등 구 파이프라인이 서브타이틀 앞에 붙이던 시간대 인사 — JSON 인사와 중복되므로 제거 */
const LEGACY_SUBTITLE_LEADING_GREETING =
  /^(?:편안한 밤 되세요!|오늘도 고생 많으셨어요!)\s*/;

export function stripLegacyRecentSubtitlePrefix(body: string): string {
  return body.replace(LEGACY_SUBTITLE_LEADING_GREETING, "").trimStart();
}

/**
 * `최근 본/찜` 방문 시각을 **Asia/Seoul** 기준으로 해석합니다.
 *
 * 호출할 때마다(페이지 방문·리마운트 등) 아래 풀에서 **무작위로 1문장**을 고릅니다.
 *
 * 1. `holidays2026`에 서울 날짜 키가 있으면 해당 `sentences`에서 랜덤
 * 2. 없으면 토·일은 `weekend`, 그 외는 `weekday` + 시간대 슬롯에 맞는 `sentences`에서 랜덤
 * 3. 슬롯 문구가 비어 있으면 `fallback.sentences`에서 랜덤
 */
export function getRecentGreetingForVisit(at: Date): string {
  try {
    const dateKey = seoulDateKey(at);
    const m = seoulMinutesSinceMidnight(at);

    const holiday = data.holidays2026[dateKey];
    const holidayLines = holiday?.sentences?.filter((s) => s.trim().length > 0);
    if (holidayLines?.length) {
      return pickRandom(holidayLines);
    }

    const kind = getRecentGreetingDayKind(at);
    let lines: string[] = [];

    if (kind === "weekend") {
      const slot = weekendSlotSeoul(m);
      lines = sentencesOrEmpty(data.weekend[slot]);
    } else {
      const slot = weekdaySlotSeoul(m);
      lines = sentencesOrEmpty(data.weekday[slot]);
    }

    if (lines.length > 0) {
      return pickRandom(lines);
    }

    const fb =
      data.fallback?.sentences?.filter((s) => s.trim().length > 0) ?? [];
    if (fb.length === 0) {
      return RECENT_VISIT_GREETING_FALLBACK;
    }
    return pickRandom(fb);
  } catch {
    return RECENT_VISIT_GREETING_FALLBACK;
  }
}
