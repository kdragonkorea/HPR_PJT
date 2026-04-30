"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** 슬라이드 노트 번호 1~11 (인덱스 0~10) — 3~11은 바텀시트·캐러셀 구역 매핑 */
export const RECENT_SLIDE_NOTE_COUNT = 11;

type RecentSlideNotesContextValue = {
  highlightedNoteIndex: number | null;
  setHighlightedNoteIndex: (index: number | null) => void;
  /** 같은 번호를 다시 누르면 선택 해제(null), 다른 번호면 해당 인덱스로 전환 */
  toggleNoteAt: (index: number) => void;
};

const RecentSlideNotesContext =
  createContext<RecentSlideNotesContextValue | null>(null);

export function RecentSlideNotesProvider({ children }: { children: ReactNode }) {
  const [highlightedNoteIndex, setHighlightedNoteIndex] = useState<number | null>(
    null,
  );

  const toggleNoteAt = useCallback((index: number) => {
    setHighlightedNoteIndex((prev) => (prev === index ? null : index));
  }, []);

  const value = useMemo(
    () => ({
      highlightedNoteIndex,
      setHighlightedNoteIndex,
      toggleNoteAt,
    }),
    [highlightedNoteIndex, toggleNoteAt],
  );

  return (
    <RecentSlideNotesContext.Provider value={value}>
      {children}
    </RecentSlideNotesContext.Provider>
  );
}

export function useRecentSlideNotes(): RecentSlideNotesContextValue {
  const ctx = useContext(RecentSlideNotesContext);
  if (!ctx) {
    return {
      highlightedNoteIndex: null,
      setHighlightedNoteIndex: () => {},
      toggleNoteAt: () => {},
    };
  }
  return ctx;
}
