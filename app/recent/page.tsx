import { BottomNav } from "@/components/sections/BottomNav";
import { Header } from "@/components/sections/Header";
import { RecentWishTabs } from "@/components/sections/RecentWishTabs";
import { recentTimelineMock } from "@/lib/mock-data";
import { getRecentCopyById, getUserARecentCopyOptions } from "@/lib/recent-copy-options";

type RecentPageProps = {
  searchParams?: {
    userid?: string | string[];
    copyKey?: string | string[];
  };
};

type MockUserId = "A" | "F" | "B" | "C" | "D" | "E";

function normalizeUserId(raw: string | string[] | undefined): MockUserId {
  const value = Array.isArray(raw) ? (raw[0] ?? "A") : (raw ?? "A");
  const normalized = value.toUpperCase();
  if (
    normalized === "F" ||
    normalized === "B" ||
    normalized === "C" ||
    normalized === "D" ||
    normalized === "E"
  ) {
    return normalized;
  }
  return "A";
}

/** 홈 페르소나별 최근 본 타임라인 유무 (목업) */
const USER_SCENARIO: Record<MockUserId, { hasRecentRecords: boolean }> = {
  A: { hasRecentRecords: true }, // 여행 경험자
  F: { hasRecentRecords: false }, // 과거 여행자 — 예약은 있으나 최근 탐색로그 없음
  B: { hasRecentRecords: true }, // 여행 탐색자
  C: { hasRecentRecords: false }, // 신규 가입자
  D: { hasRecentRecords: true }, // 비회원 탐색자 (구 C 시나리오)
  E: { hasRecentRecords: false }, // 첫 방문자 (구 D 시나리오)
};

export default async function RecentPage({ searchParams }: RecentPageProps) {
  const userId = normalizeUserId(searchParams?.userid);
  const scenario = USER_SCENARIO[userId];
  const copyKey = Array.isArray(searchParams?.copyKey)
    ? searchParams?.copyKey[0]
    : searchParams?.copyKey;
  const userACopyOptions = userId === "A" ? await getUserARecentCopyOptions() : [];
  const selectedCopy = userId === "A" ? getRecentCopyById(userACopyOptions, copyKey) : null;

  return (
    <>
      <Header />
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--app-surface)]">
        <RecentWishTabs
          groups={recentTimelineMock}
          visibleRecentTab="recentA"
          hasRecentRecords={scenario.hasRecentRecords}
          customCopy={selectedCopy}
        />
      </main>
      <BottomNav />
    </>
  );
}
