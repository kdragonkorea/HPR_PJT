import type { ReactNode } from "react";

type HomeSlideShellProps = {
  children: ReactNode;
  aside: ReactNode;
};

/**
 * `/recent`의 RecentSlideShell과 동일한 좌(폰)·우(패널) 그리드.
 * 슬라이드 노트·번호 레일 없음 — 홈 전용.
 */
export function HomeSlideShell({ children, aside }: HomeSlideShellProps) {
  return (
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
          </div>
        </div>
        {aside}
      </div>
    </div>
  );
}
