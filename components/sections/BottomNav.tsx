"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, User } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** 상단 근처에서는 항상 GNB 노출 */
const SCROLL_TOP_ALWAYS_VISIBLE = 48;
/** 아래로 숨김 판정: 한 번에 움직인 거리 (px) — 작은 튐/주소창 보정 */
const SCROLL_DOWN_HIDE_DELTA = 28;
/** 위로 노출 판정 */
const SCROLL_UP_SHOW_DELTA = 12;
/** 스크롤 리스너 연결 지연 — 초기 레이아웃·복원 스크롤 오탐 방지 */
const SCROLL_LISTENER_DELAY_MS = 320;

const iconBase =
  "h-[22px] w-[22px] shrink-0 text-neutral-900";

function HiFab() {
  return (
    <Button
      type="button"
      aria-label="채팅"
      className="absolute left-1/2 top-0 z-10 flex h-[52px] w-[52px] -translate-x-1/2 -translate-y-[46%] flex-col items-center justify-center gap-0 rounded-full bg-gradient-to-br from-sky-300 from-10% via-blue-500 to-blue-800 pb-0.5 text-white shadow-[0_6px_18px_rgba(37,99,235,0.42)] ring-[3px] ring-white transition-transform active:scale-[0.97]"
    >
      <span className="select-none text-[13px] font-bold leading-none tracking-tight">
        Hi
      </span>
      <svg
        className="mt-0.5 h-2.5 w-7 shrink-0"
        viewBox="0 0 28 10"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <path
          d="M3 3C7 9 21 9 25 3"
          stroke="white"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
      </svg>
    </Button>
  );
}

export function BottomNav() {
  const [gnbVisible, setGnbVisible] = useState(true);
  const lastScrollY = useRef(0);
  const rafId = useRef<number | null>(null);

  const onScroll = useCallback(() => {
    if (rafId.current != null) return;
    rafId.current = window.requestAnimationFrame(() => {
      rafId.current = null;
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      lastScrollY.current = y;

      if (y <= SCROLL_TOP_ALWAYS_VISIBLE) {
        setGnbVisible(true);
        return;
      }
      if (delta > SCROLL_DOWN_HIDE_DELTA) {
        setGnbVisible(false);
      } else if (delta < -SCROLL_UP_SHOW_DELTA) {
        setGnbVisible(true);
      }
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) {
      setGnbVisible(true);
      return;
    }

    let listenerAttached = false;
    const attach = () => {
      if (listenerAttached) return;
      listenerAttached = true;
      lastScrollY.current = window.scrollY;
      window.addEventListener("scroll", onScroll, { passive: true });
    };

    const timeoutId = window.setTimeout(attach, SCROLL_LISTENER_DELAY_MS);

    return () => {
      window.clearTimeout(timeoutId);
      if (listenerAttached) {
        window.removeEventListener("scroll", onScroll);
      }
      if (rafId.current != null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, [onScroll]);

  /** bfcache(뒤로/앞으로) 복원 시 스크롤·GNB 불일치 방지 */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      const y = window.scrollY;
      lastScrollY.current = y;
      setGnbVisible(y <= SCROLL_TOP_ALWAYS_VISIBLE);
    };

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center">
      <div
        data-gnb-visible={gnbVisible}
        className={`relative w-full max-w-[var(--app-shell-max-w)] transition-transform duration-300 ease-out will-change-transform ${
          gnbVisible ? "translate-y-0" : "translate-y-[calc(100%+12px)]"
        }`}
      >
        <nav
          aria-label="하단 메인 내비게이션"
          className="pointer-events-auto relative w-full overflow-visible border-t border-[var(--app-border)] bg-[var(--app-surface)] pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-1px_0_rgba(0,0,0,0.04),0_-4px_14px_rgba(0,0,0,0.06)]"
        >
          <div className="flex min-h-[50px] items-end justify-between gap-3 px-2 pb-1 sm:px-3">
            <div className="flex min-w-0 flex-1 items-end justify-between gap-0.5 pr-0.5">
              <NavItem
                icon={<Menu className={iconBase} strokeWidth={1.75} aria-hidden />}
                label="전체메뉴"
                active={false}
                ariaLabel="전체메뉴"
              />
              <NavItem
                icon={<Search className={iconBase} strokeWidth={1.75} aria-hidden />}
                label="검색"
                active={false}
                ariaLabel="검색"
              />
              <NavItem
                icon={<User className={iconBase} strokeWidth={1.75} aria-hidden />}
                label="마이페이지"
                active={false}
                ariaLabel="마이페이지"
              />
              <NavItem
                icon={
                  <Heart
                    className="h-[22px] w-[22px] shrink-0 text-[var(--app-accent)] fill-current"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                }
                label="최근본/찜"
                active
                ariaLabel="최근본 찜"
              />
            </div>
            <div className="relative h-11 w-[3.75rem] shrink-0">
              <HiFab />
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}

type NavItemProps = {
  icon: ReactNode;
  label: string;
  active: boolean;
  ariaLabel: string;
};

function NavItem({ icon, label, active, ariaLabel }: NavItemProps) {
  return (
    <Button
      type="button"
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      className="flex min-w-0 max-w-[25%] flex-1 basis-0 flex-col items-center gap-1.5 px-0.5 pb-0.5 pt-0.5"
    >
      <span className="flex shrink-0 items-center justify-center">{icon}</span>
      <span
        className={`w-full truncate text-center text-[11px] leading-tight tracking-tight ${
          active
            ? "font-semibold text-[var(--app-accent)]"
            : "font-normal text-neutral-500"
        }`}
      >
        {label}
      </span>
    </Button>
  );
}
