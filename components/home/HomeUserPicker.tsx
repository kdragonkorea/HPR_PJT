"use client";

import Link from "next/link";

type CopyOptionLite = { id: string; title: string };

type MockUserId = "A" | "F" | "B" | "C" | "D" | "E";

const PERSONAS: {
  userId: MockUserId;
  title: string;
  /** A만 맞춤 카피 폼 + 제출 */
  hasCopyForm: boolean;
}[] = [
  { userId: "A", title: "1. 여행 경험자", hasCopyForm: true },
  { userId: "F", title: "2. 과거 여행자", hasCopyForm: false },
  { userId: "B", title: "3. 여행 탐색자", hasCopyForm: false },
  { userId: "C", title: "4. 신규 가입자", hasCopyForm: false },
  { userId: "D", title: "5. 비회원 탐색자", hasCopyForm: false },
  { userId: "E", title: "6. 첫 방문자", hasCopyForm: false },
];

type HomeUserPickerProps = {
  userAOptions: CopyOptionLite[];
  defaultCopyKey: string;
};

export function HomeUserPicker({ userAOptions, defaultCopyKey }: HomeUserPickerProps) {
  const initialCopy =
    userAOptions.some((o) => o.id === defaultCopyKey) && defaultCopyKey
      ? defaultCopyKey
      : (userAOptions[0]?.id ?? "");

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--app-surface)]">
      <header className="shrink-0 border-b border-[var(--app-border)]/80 bg-white px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <h1 className="text-base font-bold leading-tight text-[var(--app-primary-text)]">
          사용자 선택
        </h1>
        <p className="mt-1 text-[11px] leading-snug text-[var(--app-secondary-text)]">
          userid에 따라 최근 본/찜 구성이 달라집니다.
        </p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3 py-4 [-webkit-overflow-scrolling:touch]">
        <div className="flex flex-col gap-3 pb-4">
          {PERSONAS.map((p) =>
            p.hasCopyForm ? (
              <div
                key={p.userId}
                className="rounded-2xl border border-[var(--app-border)] bg-white px-3 py-3 shadow-sm"
              >
                <p className="text-sm font-bold text-[var(--app-primary-text)]">
                  {p.title}
                </p>

                <form action="/recent" method="get" className="mt-3 space-y-2">
                  <input type="hidden" name="userid" value="A" />
                  <select
                    id="home-user-a-copy-key"
                    name="copyKey"
                    defaultValue={initialCopy}
                    aria-label="맞춤 카피(타이틀) 선택"
                    className="w-full rounded-lg border border-[var(--app-border)] bg-white px-2.5 py-2 text-xs text-[var(--app-primary-text)]"
                  >
                    {userAOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[var(--app-accent)] px-3 py-2.5 text-xs font-semibold text-white active:opacity-90"
                  >
                    최근본 페이지 이동
                  </button>
                </form>
              </div>
            ) : (
              <Link
                key={p.userId}
                href={`/recent?userid=${p.userId}`}
                className="block rounded-2xl border border-[var(--app-border)] bg-white px-3 py-3 shadow-sm transition active:bg-black/[0.04]"
              >
                <p className="text-sm font-bold text-[var(--app-primary-text)]">
                  {p.title}
                </p>
                <p className="mt-2 text-[11px] font-medium text-[var(--app-accent)]">
                  탭하여 이동 →
                </p>
              </Link>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
