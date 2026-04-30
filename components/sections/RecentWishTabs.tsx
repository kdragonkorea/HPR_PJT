"use client";

import { useState } from "react";
import type { TimelineDayGroup } from "@/lib/mock-data";
import type { RecentCopyOption } from "@/lib/recent-copy-types";
import { useRecentSlideNotes } from "@/components/recent/RecentSlideNotesContext";
import { scrollSlideNotePanelIntoView } from "@/components/recent/scroll-slide-note-panel";
import { EmptyWishLoginPanel } from "@/components/sections/EmptyWishLoginPanel";
import { RecentViewBottomSheet } from "@/components/sections/RecentViewBottomSheet";

type TabKey = "recentA" | "recentB" | "wish";

type RecentWishTabsProps = {
  groups: TimelineDayGroup[];
  /** 사용자별로 노출할 최근 본 탭 (A 또는 B 하나만 노출) */
  visibleRecentTab: "recentA" | "recentB";
  /** 노출된 최근 본 탭의 기록 존재 여부 */
  hasRecentRecords: boolean;
  /** 사용자 A 드롭다운에서 선택한 맞춤 카피 */
  customCopy?: RecentCopyOption | null;
};

function tabClass(selected: boolean) {
  return `relative flex min-h-12 items-center justify-center gap-1 px-1 py-3 text-center text-sm sm:text-base ${
    selected
      ? "font-bold text-[var(--app-primary-text)] after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:bg-[var(--app-primary-text)] sm:after:inset-x-2"
      : "font-medium text-[var(--app-muted-text)]"
  }`;
}

/** 최근 본 탭 + 우측 1번 노트 버튼 — 하단 인디케이터는 셀 전체 너비 */
function recentTabWithNoteOneClass(selected: boolean) {
  return `relative flex min-h-12 min-w-0 items-stretch ${
    selected
      ? "after:pointer-events-none after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:bg-[var(--app-primary-text)] sm:after:inset-x-2"
      : ""
  }`;
}

function recentTabLabelClass(selected: boolean) {
  return `flex min-h-12 min-w-0 flex-1 items-center justify-center px-1 py-3 text-center text-sm sm:text-base ${
    selected
      ? "font-bold text-[var(--app-primary-text)]"
      : "font-medium text-[var(--app-muted-text)]"
  }`;
}

export function RecentWishTabs({
  groups,
  visibleRecentTab,
  hasRecentRecords,
  customCopy,
}: RecentWishTabsProps) {
  const [active, setActive] = useState<TabKey>(visibleRecentTab);
  const { highlightedNoteIndex, toggleNoteAt } = useRecentSlideNotes();

  const showRecentSheet = active === visibleRecentTab;

  const onSlideNoteOneClick = () => {
    toggleNoteAt(0);
    scrollSlideNotePanelIntoView();
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--app-surface)]">
      <div
        role="tablist"
        aria-label="최근 본 및 찜 전환"
        className="grid shrink-0 grid-cols-2 border-b border-[var(--app-border)] bg-[var(--app-surface)]"
      >
        {visibleRecentTab === "recentA" ? (
          <div className={recentTabWithNoteOneClass(active === "recentA")}>
            <button
              type="button"
              role="tab"
              aria-selected={active === "recentA"}
              id="tab-recent-a"
              onClick={() => setActive("recentA")}
              className={recentTabLabelClass(active === "recentA")}
            >
              <span className="truncate">최근 본 (A)</span>
            </button>
            <div className="flex shrink-0 items-center pr-1.5">
              <button
                type="button"
                aria-label="슬라이드 노트 1번(최근 본 영역 선정) 표시"
                aria-pressed={highlightedNoteIndex === 0}
                onClick={onSlideNoteOneClick}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--app-accent)] ${
                  highlightedNoteIndex === 0
                    ? "border-[var(--app-accent)] bg-[var(--app-accent)] text-white shadow-sm"
                    : "border-[var(--app-border)] bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50"
                }`}
              >
                1
              </button>
            </div>
          </div>
        ) : (
          <div className={recentTabWithNoteOneClass(active === "recentB")}>
            <button
              type="button"
              role="tab"
              aria-selected={active === "recentB"}
              id="tab-recent-b"
              onClick={() => setActive("recentB")}
              className={recentTabLabelClass(active === "recentB")}
            >
              <span className="truncate">최근 본 (B)</span>
            </button>
            <div className="flex shrink-0 items-center pr-1.5">
              <button
                type="button"
                aria-label="슬라이드 노트 1번(최근 본 영역 선정) 표시"
                aria-pressed={highlightedNoteIndex === 0}
                onClick={onSlideNoteOneClick}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--app-accent)] ${
                  highlightedNoteIndex === 0
                    ? "border-[var(--app-accent)] bg-[var(--app-accent)] text-white shadow-sm"
                    : "border-[var(--app-border)] bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50"
                }`}
              >
                1
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={active === "wish"}
          id="tab-wish"
          onClick={() => setActive("wish")}
          className={tabClass(active === "wish")}
        >
          <span className="shrink-0">찜</span>
          <span
            className="shrink-0 rounded-full bg-gradient-to-r from-[var(--badge-from)] to-[var(--badge-to)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white sm:px-2 sm:text-xs"
            aria-hidden
          >
            AI 비교
          </span>
        </button>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--app-surface)]">
        {showRecentSheet ? (
          <RecentViewBottomSheet
            groups={groups}
            hasRecentRecords={hasRecentRecords}
            recentTab={visibleRecentTab}
            customCopy={customCopy}
          />
        ) : null}
        {active === "wish" ? <EmptyWishLoginPanel /> : null}
      </div>
    </div>
  );
}
