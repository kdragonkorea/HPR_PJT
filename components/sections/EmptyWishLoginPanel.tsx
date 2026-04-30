import { Info } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** 찜 탭 — 로그인 필요 (스크린샷 동일 카피·레이아웃) */
export function EmptyWishLoginPanel() {
  return (
    <div
      role="status"
      className="flex min-h-[min(70vh,520px)] flex-col items-center justify-center px-[var(--app-gutter-x)] py-12 text-center"
      aria-live="polite"
    >
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5E7EB]"
        aria-hidden
      >
        <Info className="h-8 w-8 text-white" strokeWidth={2.5} />
      </div>
      <p className="mt-6 text-base font-bold text-[var(--app-secondary-text)]">
        로그인이 필요한 서비스입니다.
      </p>
      <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--app-muted-text)]">
        로그인 후,
        <br />
        마음에 드는 상품을 찜해보세요!
      </p>
      <Button
        type="button"
        aria-label="로그인 하기"
        className="mt-8 min-h-11 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-10 text-sm font-semibold text-[var(--app-link)]"
      >
        로그인 하기
      </Button>
    </div>
  );
}
