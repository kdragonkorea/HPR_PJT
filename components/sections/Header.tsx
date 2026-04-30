import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-center border-b border-[var(--app-border)] bg-[var(--app-surface)] px-[var(--app-gutter-x)]">
      <Link
        href="/"
        aria-label="뒤로 가기"
        className="absolute left-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--app-primary-text)] transition-colors hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--app-accent)]"
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={2} aria-hidden />
      </Link>
      <h1 className="text-lg font-bold leading-none text-[var(--app-primary-text)]">
        최근 본/찜
      </h1>
    </header>
  );
}
