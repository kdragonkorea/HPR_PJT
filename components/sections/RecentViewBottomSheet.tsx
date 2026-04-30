"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import type { TimelineDayGroup } from "@/lib/mock-data";
import type { RecentCopyOption } from "@/lib/recent-copy-types";
import {
  buildSubtitleWithGreeting,
  getFirstRecommendBlockCopy,
  safeRecentGreeting,
} from "@/lib/recent-sheet-copy";
import { EmptyRecentBPanel } from "@/components/sections/EmptyRecentBPanel";
import { LiveSaleCarousel } from "@/components/sections/LiveSaleCarousel";
import { ListSummaryBar } from "@/components/sections/ListSummaryBar";
import { TimelineList } from "@/components/sections/TimelineList";
import { useRecentSlideNotes } from "@/components/recent/RecentSlideNotesContext";
import { scrollSlideNotePanelIntoView } from "@/components/recent/scroll-slide-note-panel";
import { SheetNoteBlockAnchor } from "@/components/recent/SheetNoteBlockAnchor";
import {
  personalCopyBodyTextClass,
  personalCopyTitleClass,
} from "@/lib/personal-copy-typography";

type RecentViewBottomSheetProps = {
  groups: TimelineDayGroup[];
  recentTab: "recentA" | "recentB";
  hasRecentRecords: boolean;
  customCopy?: RecentCopyOption | null;
};

/** 탭 아래 영역 대비 최대 높이(%) — GNB는 z-50으로 위에 두고, 시트 내부 패딩으로 겹침 방지 */
const SHEET_MAX_PCT = 98;
/** 진입 시 부분 노출(피크) 기본 높이 */
const SHEET_DEFAULT_PEEK_PCT = 30;
/** 이 비율 이상이면 확장 모드(추천 전체·내부 스크롤) */
const SHEET_EXPAND_THRESHOLD_PCT = 44;
/** 이 값 이하로 놓으면 완전 닫힘(1차 하드 클로즈) */
const SHEET_HARD_CLOSE_PCT = 8;
/** 피크대에서 추가로 아래로 당겨 닫을 때 이전 안정 높이 상한 */
const SHEET_PEEK_BAND_MAX_PCT = 36;
/** 2단계(추가 하향 드래그) 완전 닫힘 판정 — 끝 높이 상한 */
const SHEET_SECOND_CLOSE_END_MAX_PCT = 15;

/**
 * 최근 본 페이지 — 바텀시트 노출·인터랙션 정책 (요약)
 *
 * 1) 피크(부분 노출): 진입 시 `SHEET_DEFAULT_PEEK_PCT` 높이. 핸들 + 첫 타이틀(최대 2줄) + 서브타이틀(최대 2줄)만 노출·`overflow-hidden`으로 클립.
 *    확장 모드로 전환되면 이 피크 전용 레이아웃은 언마운트되어, 타이틀/서브가 확장 스크롤 안으로만 존재(피크 블록이 확장 높이 조절에 같이 붙어 따라다니지 않음).
 * 2) 확장: 높이 ≥ `SHEET_EXPAND_THRESHOLD_PCT`이면 단일 스크롤 — sticky는 핸들 띠만, 타이틀·서브 전체 + 캐러셀은 함께 스크롤.
 * 3) 축소·닫기: 손을 떼면 높이 유지(1단계). 피크대에서 추가 하향 드래그 또는 `≤SHEET_HARD_CLOSE_PCT`로 완전 닫힘.
 * 4) 재진입: 마운트 시 피크 기본값·로딩 초기화.
 * 5) z-order: 시트 `z-30` < GNB `z-50`, 시트 하단 GNB 패딩.
 * 6) 스크롤: 히어로와 시트 내부 `overscroll-behavior: contain`으로 분리.
 * 7) 로딩: UI 선노출, `contentReady` 전 스켈레톤.
 */
export function RecentViewBottomSheet({
  groups,
  recentTab,
  hasRecentRecords,
  customCopy,
}: RecentViewBottomSheetProps) {
  const [sheetPct, setSheetPct] = useState(SHEET_DEFAULT_PEEK_PCT);
  const [isDragging, setIsDragging] = useState(false);
  const [contentReady, setContentReady] = useState(false);
  const [visitGreeting, setVisitGreeting] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const latestDragPctRef = useRef(SHEET_DEFAULT_PEEK_PCT);
  const lastSettledPctRef = useRef(SHEET_DEFAULT_PEEK_PCT);

  const drag = useRef({
    startY: 0,
    startPct: SHEET_DEFAULT_PEEK_PCT,
  });

  const { title: peekTitle, subtitleBody: peekSubtitleBody } =
    getFirstRecommendBlockCopy(customCopy);
  const copyVersion = customCopy?.id ?? "default";

  useLayoutEffect(() => {
    setVisitGreeting(safeRecentGreeting(new Date()));
  }, []);

  useEffect(() => {
    latestDragPctRef.current = sheetPct;
  }, [sheetPct]);

  /** 추천 데이터 로딩 시뮬레이션 — UI는 먼저 노출, 이후 스켈레톤 → 실콘텐츠 */
  useEffect(() => {
    setContentReady(false);
    const id = window.setTimeout(() => setContentReady(true), 720);
    return () => window.clearTimeout(id);
  }, [copyVersion]);

  const clampPctRaw = useCallback((v: number) => {
    return Math.min(SHEET_MAX_PCT, Math.max(0, v));
  }, []);

  const applySettle = useCallback(
    (endPctRaw: number) => {
      const end = clampPctRaw(endPctRaw);
      const prev = lastSettledPctRef.current;

      if (end <= SHEET_HARD_CLOSE_PCT) {
        setSheetPct(0);
        lastSettledPctRef.current = 0;
        latestDragPctRef.current = 0;
        return;
      }

      if (
        prev > 0 &&
        prev <= SHEET_PEEK_BAND_MAX_PCT &&
        end < prev - 4 &&
        end <= SHEET_SECOND_CLOSE_END_MAX_PCT
      ) {
        setSheetPct(0);
        lastSettledPctRef.current = 0;
        latestDragPctRef.current = 0;
        return;
      }

      if (prev === 0 && end > 5 && end < SHEET_DEFAULT_PEEK_PCT - 2) {
        setSheetPct(SHEET_DEFAULT_PEEK_PCT);
        lastSettledPctRef.current = SHEET_DEFAULT_PEEK_PCT;
        latestDragPctRef.current = SHEET_DEFAULT_PEEK_PCT;
        return;
      }

      setSheetPct(end);
      lastSettledPctRef.current = end;
      latestDragPctRef.current = end;
    },
    [clampPctRaw],
  );

  const isExpanded = sheetPct >= SHEET_EXPAND_THRESHOLD_PCT;
  const peekSubtitle = buildSubtitleWithGreeting(visitGreeting, peekSubtitleBody);
  const { highlightedNoteIndex, toggleNoteAt } = useRecentSlideNotes();

  const onNoteAnchorClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleNoteAt(1);
    scrollSlideNotePanelIntoView();
  };

  const attachDragListeners = useCallback(
    (handle: HTMLDivElement) => {
      const move = (ev: PointerEvent) => {
        if (!containerRef.current) return;
        const h = containerRef.current.getBoundingClientRect().height;
        if (h <= 0) return;
        const dy = drag.current.startY - ev.clientY;
        const dPct = (dy / h) * 100;
        const next = clampPctRaw(drag.current.startPct + dPct);
        latestDragPctRef.current = next;
        setSheetPct(next);
      };

      const up = (ev: PointerEvent) => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        setIsDragging(false);
        try {
          handle.releasePointerCapture(ev.pointerId);
        } catch {
          // noop
        }
        applySettle(latestDragPctRef.current);
      };

      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    },
    [applySettle, clampPctRaw],
  );

  const onDragHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    setIsDragging(true);
    drag.current.startY = e.clientY;
    drag.current.startPct = latestDragPctRef.current;
    attachDragListeners(handle);
  };

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-0 w-full min-w-0 flex-1 flex-col"
    >
      <div
        className="absolute inset-0 z-0 touch-pan-y overflow-y-auto overscroll-y-contain bg-[var(--app-surface)] pb-[min(32vh,14rem)] [-webkit-overflow-scrolling:touch] [overscroll-behavior:contain]"
        aria-label={
          hasRecentRecords
            ? `최근 본 ${recentTab === "recentA" ? "A" : "B"} 상품 목록`
            : `최근 본 ${recentTab === "recentA" ? "A" : "B"} 안내`
        }
      >
        {hasRecentRecords ? (
          <>
            <ListSummaryBar />
            <TimelineList groups={groups} />
          </>
        ) : (
          <EmptyRecentBPanel />
        )}
      </div>

      {sheetPct <= 0 ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="바텀시트 열기"
          onPointerDown={onDragHandlePointerDown}
          className="pointer-events-auto absolute bottom-0 left-0 right-0 z-[30] flex flex-col items-center rounded-t-2xl border border-b-0 border-[var(--app-border)] bg-[var(--app-surface)] pt-2 shadow-[0_-8px_28px_rgba(0,0,0,0.12)] touch-none"
        >
          <span className="mb-2 h-1 w-10 rounded-full bg-[var(--app-timeline)]" />
        </div>
      ) : null}

      <section
        aria-label="추천 여행 바텀시트"
        aria-hidden={sheetPct <= 0}
        className={`pointer-events-none absolute bottom-0 left-0 right-0 z-[30] flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-t-3xl bg-[var(--app-surface)] shadow-[0_-10px_40px_rgba(0,0,0,0.18)] ${
          isDragging ? "" : "transition-[height] duration-200 ease-out"
        }`}
        style={{
          height: sheetPct > 0 ? `${sheetPct}%` : 0,
        }}
      >
        <div
          className="pointer-events-auto box-border flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden bg-[var(--app-surface)]"
          aria-label="바텀시트·추천 콘텐츠"
        >
          <div
            className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-[var(--app-border)]/40 bg-[var(--app-surface)] px-[var(--app-gutter-x)] pb-2 pt-2 touch-none"
            onPointerDown={onDragHandlePointerDown}
          >
            <span className="col-start-1" aria-hidden />
            <div
              role="slider"
              aria-valuenow={Math.round(sheetPct)}
              aria-valuemin={0}
              aria-valuemax={SHEET_MAX_PCT}
              aria-label="바텀시트 높이 조절"
              aria-orientation="vertical"
              tabIndex={0}
              className="col-start-2 mx-auto flex h-6 w-14 cursor-grab items-center justify-center rounded-full active:cursor-grabbing"
            >
              <span className="h-1 w-10 rounded-full bg-[var(--app-timeline)]" />
            </div>
            <div className="col-start-3 flex justify-end">
              <button
                type="button"
                aria-label="슬라이드 노트 2번(바텀시트 기획) 영역 강조"
                aria-pressed={highlightedNoteIndex === 1}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onNoteAnchorClick}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--app-accent)] ${
                  highlightedNoteIndex === 1
                    ? "border-[var(--app-accent)] bg-[var(--app-accent)] text-white shadow-sm"
                    : "border-[var(--app-border)] bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50"
                }`}
              >
                2
              </button>
            </div>
          </div>

          {!isExpanded ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-[var(--app-gutter-x)] pb-2 pt-2">
              <SheetNoteBlockAnchor noteIndex={2}>
                <h2 className={`${personalCopyTitleClass} line-clamp-2 shrink-0`}>
                  {peekTitle}
                </h2>
              </SheetNoteBlockAnchor>
              {contentReady ? (
                <SheetNoteBlockAnchor
                  noteIndex={3}
                  className="mt-3"
                  pinRowClassName="items-start pt-0.5"
                >
                  <p
                    className={`${personalCopyBodyTextClass} line-clamp-2 shrink-0`}
                    suppressHydrationWarning
                  >
                    {peekSubtitle}
                  </p>
                </SheetNoteBlockAnchor>
              ) : (
                <div className="mt-3 shrink-0 space-y-2" aria-hidden>
                  <div className="h-4 w-full animate-pulse rounded-md bg-neutral-200/80" />
                  <div className="h-4 w-[92%] animate-pulse rounded-md bg-neutral-200/70" />
                </div>
              )}
            </div>
          ) : (
            <div className="min-h-0 min-w-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch] [overscroll-behavior:contain]">
              <div className="px-[var(--app-gutter-x)] pb-2 pt-2">
                <SheetNoteBlockAnchor noteIndex={2}>
                  <h2 className={personalCopyTitleClass}>{peekTitle}</h2>
                </SheetNoteBlockAnchor>
                {contentReady ? (
                  <SheetNoteBlockAnchor
                    noteIndex={3}
                    className="mt-3"
                    pinRowClassName="items-start pt-0.5"
                  >
                    <p
                      className={personalCopyBodyTextClass}
                      suppressHydrationWarning
                    >
                      {peekSubtitle}
                    </p>
                  </SheetNoteBlockAnchor>
                ) : (
                  <div className="mt-3 space-y-2" aria-hidden>
                    <div className="h-4 w-full animate-pulse rounded-md bg-neutral-200/80" />
                    <div className="h-4 w-[94%] animate-pulse rounded-md bg-neutral-200/75" />
                    <div className="h-4 w-[88%] animate-pulse rounded-md bg-neutral-200/70" />
                  </div>
                )}
              </div>
              <LiveSaleCarousel
                copy={customCopy}
                contentReady={contentReady}
                leadCopyShownExternally
              />
              <div
                className="h-[var(--app-bottom-gnb-pad)] shrink-0"
                aria-hidden
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
