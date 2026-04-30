import type { TimelineDayGroup } from "@/lib/mock-data";
import { TravelHistoryCard } from "@/components/sections/TravelHistoryCard";

type TimelineListProps = {
  groups: TimelineDayGroup[];
};

export function TimelineList({ groups }: TimelineListProps) {
  return (
    <div className="px-[var(--app-gutter-x)] pb-28">
      {groups.map((group) => (
        <section key={group.dateLabel} aria-label={`${group.dateLabel} 그룹`}>
          <div className="relative">
            <div className="absolute bottom-0 left-[7px] top-6 w-px bg-[var(--app-timeline)]" />
            <div className="relative flex items-center gap-2 py-2">
              <span className="relative z-10 h-2 w-2 shrink-0 rounded-full bg-[var(--app-primary-text)]" />
              <h2 className="text-sm font-bold text-[var(--app-primary-text)]">
                {group.dateLabel}
              </h2>
            </div>
            <div className="relative pl-3">
              {group.items.map((item) => (
                <TravelHistoryCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
