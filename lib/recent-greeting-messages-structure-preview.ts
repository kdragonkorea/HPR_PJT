import greetingData from "@/data/config/recent-greeting-messages.json";

type SlotBlock = { sentences: string[] };
type HolidayEntry = { name: string; type: string; sentences: string[] };

function shrinkSentences(sentences: readonly string[], max = 2): string[] {
  if (sentences.length <= max) return [...sentences];
  return [...sentences.slice(0, max), `… (원본 ${sentences.length}개)`];
}

function shrinkSlots(
  slots: Record<string, SlotBlock>,
): Record<string, { sentences: string[] }> {
  return Object.fromEntries(
    Object.entries(slots).map(([k, v]) => [
      k,
      { sentences: shrinkSentences(v.sentences) },
    ]),
  );
}

/** `recent-greeting-messages.json`과 동기화된 구조 요약(JSON 문자열). 노트 패널 등에서 표시용. */
export function getGreetingMessagesStructurePreviewJson(): string {
  const weekday = shrinkSlots(
    greetingData.weekday as Record<string, SlotBlock>,
  );
  const weekend = shrinkSlots(
    greetingData.weekend as Record<string, SlotBlock>,
  );

  const holidayKeys = Object.keys(greetingData.holidays2026).sort();
  const holidays2026: Record<string, unknown> = {};

  for (const key of holidayKeys.slice(0, 2)) {
    const entry = (greetingData.holidays2026 as Record<string, HolidayEntry>)[
      key
    ];
    holidays2026[key] = {
      name: entry.name,
      type: entry.type,
      sentences: shrinkSentences(entry.sentences),
    };
  }

  if (holidayKeys.length > 2) {
    holidays2026[
      `… (그 외 ${holidayKeys.length - 2}개 일자, 키는 YYYY-MM-DD, 값은 name·type·sentences)`
    ] = "data/config/recent-greeting-messages.json 참고";
  }

  const preview = {
    meta: greetingData.meta,
    timeSlots: greetingData.timeSlots,
    weekday,
    weekend,
    holidays2026,
    fallback: {
      sentences: shrinkSentences(
        (greetingData.fallback as SlotBlock).sentences,
      ),
    },
  };

  return JSON.stringify(preview, null, 2);
}

/** 모듈 로드 시 한 번 생성(노트 패널 표시용). */
export const GREETING_MESSAGES_STRUCTURE_PREVIEW_JSON =
  getGreetingMessagesStructurePreviewJson();
