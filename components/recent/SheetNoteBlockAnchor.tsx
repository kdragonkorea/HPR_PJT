"use client";

import type { ReactNode } from "react";
import { useRecentSlideNotes } from "@/components/recent/RecentSlideNotesContext";
import { scrollSlideNotePanelIntoView } from "@/components/recent/scroll-slide-note-panel";

function pinButtonClass(selected: boolean) {
  return `flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--app-accent)] ${
    selected
      ? "border-[var(--app-accent)] bg-[var(--app-accent)] text-white shadow-sm"
      : "border-[var(--app-border)] bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50"
  }`;
}

function SlideNotePinButton({ noteIndex }: { noteIndex: number }) {
  const displayNumber = noteIndex + 1;
  const { highlightedNoteIndex, toggleNoteAt } = useRecentSlideNotes();
  const selected = highlightedNoteIndex === noteIndex;

  return (
    <button
      type="button"
      aria-label={`슬라이드 노트 ${displayNumber}번 표시`}
      aria-pressed={selected}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={() => {
        toggleNoteAt(noteIndex);
        scrollSlideNotePanelIntoView();
      }}
      className={pinButtonClass(selected)}
    >
      {displayNumber}
    </button>
  );
}

type SheetNoteBlockAnchorProps = {
  /** 슬라이드 컨텍스트 인덱스(0부터) — 표시 숫자는 index+1 */
  noteIndex: number;
  children: ReactNode;
  /** 겉 래퍼 (예: 본문 블록 `mt-3`) */
  className?: string;
  /** 핀 행 정렬 — 첫 줄 기준: `items-start pt-0.5`, 캐러셀 상단: `mt-8 items-start pt-1` 등 */
  pinRowClassName?: string;
};

/**
 * 타이틀·본문·캐러셀 등 블록과 겹치는 단일 그리드 셀에 핀을 올려,
 * 본문은 그대로 두고 도형만 좌측(패딩 쪽)으로 밀어 둡니다.
 */
export function SheetNoteBlockAnchor({
  noteIndex,
  children,
  className = "",
  pinRowClassName = "items-start pt-0.5",
}: SheetNoteBlockAnchorProps) {
  return (
    <div className={`relative isolate grid min-w-0 grid-cols-1 ${className}`}>
      <div className="col-start-1 row-start-1 min-w-0">{children}</div>
      <div
        className={`pointer-events-none col-start-1 row-start-1 flex w-full justify-start self-start pl-0 ${pinRowClassName}`}
      >
        <span className="pointer-events-auto -translate-x-[calc(100%+0.375rem)]">
          <SlideNotePinButton noteIndex={noteIndex} />
        </span>
      </div>
    </div>
  );
}
