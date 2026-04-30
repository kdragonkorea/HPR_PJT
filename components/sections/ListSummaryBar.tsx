import { Button } from "@/components/ui/Button";
import { recentTimelineMockCount } from "@/lib/mock-data";

export function ListSummaryBar() {
  return (
    <div className="flex items-center justify-between px-[var(--app-gutter-x)] py-3">
      <p className="text-sm text-[var(--app-secondary-text)]">
        총{" "}
        <span className="font-semibold text-[var(--app-primary-text)]">
          {recentTimelineMockCount}
        </span>
        개
      </p>
      <Button
        type="button"
        aria-label="전체 삭제"
        className="text-sm text-[var(--app-muted-text)] underline decoration-[var(--app-muted-text)] underline-offset-2"
      >
        전체삭제
      </Button>
    </div>
  );
}
