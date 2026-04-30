"use client";

import type { ReactNode } from "react";
import {
  RecentSlideNotesProvider,
  RECENT_SLIDE_NOTE_COUNT,
  useRecentSlideNotes,
} from "@/components/recent/RecentSlideNotesContext";
import { SlideNoteRationaleContent } from "@/components/recent/SlideNoteRationaleContent";
import { SlideNoteSheetRegionContent } from "@/components/recent/SlideNoteSheetRegionContent";
import {
  SLIDE_NOTE_PANEL_BADGE,
  SLIDE_NOTE_PANEL_H2,
  SLIDE_NOTE_PANEL_H3,
  SLIDE_NOTE_PANEL_H3_DIVIDED,
  SLIDE_NOTE_PANEL_ROOT,
  SLIDE_NOTE_PANEL_TITLE_ROW,
  SLIDE_NOTE_PANEL_UL,
} from "@/lib/recent-slide-note-panel-layout";

function SlideNotePurposeContent() {
  const h3Sub = `${SLIDE_NOTE_PANEL_H3} mt-2`;

  return (
    <div className={SLIDE_NOTE_PANEL_ROOT}>
      <div className={SLIDE_NOTE_PANEL_TITLE_ROW}>
        <span className={SLIDE_NOTE_PANEL_BADGE} aria-hidden>
          2
        </span>
        <h2 className={SLIDE_NOTE_PANEL_H2}>
          바텀시트
          <span className="sr-only">(슬라이드 노트 2번)</span>
        </h2>
      </div>

      <section className="flex flex-col gap-2">
        <h3 className={SLIDE_NOTE_PANEL_H3}>바텀시트 목적</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>최근 본 상품을 보러 온 사용자에게 탐색 흐름이 끊기지 않도록 함</li>
          <li>
            한 화면에서 빠른 접근이 가능해 관심사에 맞는 상품 추천을 하기 쉬움
          </li>
          <li>모바일 환경에서 추천 경험에 맞게 구성됨</li>
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className={SLIDE_NOTE_PANEL_H3_DIVIDED}>바텀시트 활용 트리거</h3>

        <h3 className={h3Sub}>기본 노출 규칙</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>
            사용자가 &lsquo;최근 본 페이지&rsquo; 진입 시 바텀시트 자동 노출
          </li>
          <li>
            초기 상태는 부분 노출로 표시 (첫 번째 타이틀 + 서브타이틀 2줄까지 고정
            노출)
          </li>
          <li>핸들은 (-) 피크 영역 상단에 항상 포함</li>
        </ul>

        <h3 className={h3Sub}>인터랙션 확장</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>사용자가 바텀시트 상단 핸들(바)을 위로 드래그</li>
          <li>바텀시트는 최대 &lsquo;탭 영역 하단&rsquo;까지만 확장 가능</li>
          <li>상단에 &lsquo;최근 본 / 찜&rsquo; 탭은 항상 고정 노출</li>
          <li>확장 시 추천 콘텐츠 전체 확인 가능</li>
        </ul>

        <h3 className={h3Sub}>인터랙션 축소 및 종료</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>사용자가 바텀시트를 아래로 드래그</li>
          <li>1단계: 축소한 위치에서 멈춤</li>
          <li>
            2단계: 추가 드래그 시 연속 제스처 내 조건부 닫힘 완전히 닫힘
          </li>
          <li>재노출 정책: 페이지 재진입 시 디폴트 상태 (기본 노출)</li>
          <li>노출 우선순위: GNB 하단 UI가 우선적으로 상위 노출</li>
        </ul>

        <h3 className={h3Sub}>스크롤 연동 여부</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>기본 페이지 스크롤 시 바텀시트 유지</li>
          <li>
            바텀시트에서 스크롤 시 기본 페이지 유지, 바텀시트 내 스크롤 이동
          </li>
        </ul>

        <h3 className={h3Sub}>성능·노출 범위</h3>
        <ul className={SLIDE_NOTE_PANEL_UL}>
          <li>
            성능/로딩 트리거: 바텀시트 노출 시점과 데이터 로딩은 UI 먼저 노출 후
            데이터 로딩 (스켈레톤)
          </li>
          <li>
            바텀시트 노출 범위: 최근 본 탭에서만 노출하며, 찜 탭에서는 미노출
          </li>
        </ul>
      </section>
    </div>
  );
}

function SlideNotePanel({ index }: { index: number }) {
  if (index === 0) return <SlideNoteRationaleContent />;
  if (index === 1) return <SlideNotePurposeContent />;
  if (index >= 2 && index <= 10) {
    return <SlideNoteSheetRegionContent displayNumber={index + 1} />;
  }
  return null;
}

function SlideNoteNumberRail() {
  const { highlightedNoteIndex, toggleNoteAt } = useRecentSlideNotes();

  return (
    <nav
      className="pointer-events-none absolute right-2 top-1/2 z-[45] flex max-h-[min(520px,78dvh)] w-9 -translate-y-1/2 flex-col items-center justify-center"
      aria-label="슬라이드 노트 번호"
    >
      <div className="pointer-events-auto flex max-h-full min-h-0 w-full flex-col gap-0.5 overflow-y-auto overscroll-y-contain rounded-xl border border-neutral-200/90 bg-white/95 p-1 shadow-md backdrop-blur-sm [-webkit-overflow-scrolling:touch]">
        {Array.from({ length: RECENT_SLIDE_NOTE_COUNT }, (_, i) => {
          const num = i + 1;
          const selected = highlightedNoteIndex === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggleNoteAt(i)}
              aria-label={`슬라이드 노트 ${num}번 표시`}
              aria-pressed={selected}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--app-accent)] ${
                selected
                  ? "border-[var(--app-accent)] bg-[var(--app-accent)] text-white shadow-sm"
                  : "border-transparent text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function SlideNotesAside() {
  const { highlightedNoteIndex } = useRecentSlideNotes();
  const active = highlightedNoteIndex;

  return (
    <aside className="flex min-h-0 w-full flex-[3] flex-col border-t border-neutral-200/80 bg-white lg:min-h-dvh lg:border-l lg:border-t-0">
      <div className="flex flex-1 flex-col px-8 py-10 lg:px-14 lg:py-12">
        <div
          id="recent-slide-note-panel"
          className={`min-h-[min(60vh,520px)] flex-1 overflow-y-auto rounded-lg px-3 py-3 transition-[box-shadow,border-color] duration-200 ${
            active !== null
              ? "border-2 border-solid border-[var(--app-accent)] bg-[#fafbfc] shadow-[0_0_0_4px_rgba(94,53,177,0.12),0_8px_24px_rgba(15,23,42,0.08)]"
              : "border border-dashed border-neutral-200 bg-[#fafbfc]"
          }`}
        >
          {active === null ? (
            <p className="m-0 text-sm leading-relaxed text-neutral-600">
              화면에 표시된 번호(1~{RECENT_SLIDE_NOTE_COUNT}번)는 이 영역의 기획
              노트 번호와 1:1로 대응합니다. 같은 숫자가 적힌 버튼·뱃지·라벨을
              누르면(예: 타이틀 주변, 프레임 오른쪽 번호 띠, 바텀시트 핸들 줄
              등) 여기에 해당 번호의 노트가 열립니다.
            </p>
          ) : (
            <SlideNotePanel index={active} />
          )}
        </div>
      </div>
    </aside>
  );
}

export function RecentSlideShell({ children }: { children: ReactNode }) {
  return (
    <RecentSlideNotesProvider>
      <div className="flex min-h-dvh w-full flex-col bg-[#eceef2] lg:min-h-screen">
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:items-start">
          <div className="flex min-h-0 w-full flex-[2] shrink-0 flex-col items-center justify-center border-b border-neutral-200/90 bg-gradient-to-b from-white to-[#f7f8fa] px-5 py-6 lg:sticky lg:top-0 lg:z-10 lg:max-h-dvh lg:min-h-0 lg:overflow-y-auto lg:self-start lg:border-b-0 lg:border-r lg:py-8">
            <div
              className="recent-slide-phone relative isolate flex w-full max-w-full flex-col overflow-hidden rounded-[2rem] border border-neutral-200/90 bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.12)] [transform:translateZ(0)]"
              style={{
                aspectRatio: "390 / 844",
                width:
                  "min(100%, 390px, calc(min(844px, calc(100dvh - 3rem)) * 390 / 844))",
                maxHeight: "min(844px, calc(100dvh - 3rem))",
              }}
            >
              <div className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden bg-white">
                {children}
              </div>
              <SlideNoteNumberRail />
            </div>
          </div>
          <SlideNotesAside />
        </div>
      </div>
    </RecentSlideNotesProvider>
  );
}
