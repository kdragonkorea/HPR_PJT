import Image from "next/image";
import { Heart, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { TravelHistoryItem } from "@/lib/mock-data";
import { travelImageUrlForId } from "@/lib/travel-image-url";

type TravelHistoryCardProps = {
  item: TravelHistoryItem;
};

const THUMB = 96;

/**
 * 카드 레이아웃 규칙
 * - 삭제(X)는 **텍스트 열**(`relative`) 안에서만 `absolute` — 이미지와 같은 flex 행에 두면
 *   뷰포트/플렉스 shrink 시 이미지 좌상단과 겹치는 사례가 반복됨.
 */
export function TravelHistoryCard({ item }: TravelHistoryCardProps) {
  const src = item.imageUrl ?? travelImageUrlForId(item.id, 400);

  return (
    <div className="relative flex gap-3 pl-1">
      <div className="relative mt-2 h-3 w-3 shrink-0 rounded-full border-2 border-[var(--app-muted-text)] bg-[var(--app-surface)]" />
      <div className="flex min-w-0 flex-1 gap-3 pb-6">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--app-timeline)]">
          <Image
            src={src}
            alt=""
            width={THUMB}
            height={THUMB}
            sizes={`${THUMB}px`}
            unoptimized
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute bottom-1 right-1 rounded-full bg-black/20 p-1 shadow-[0_0_0_1px_rgba(255,255,255,0.9)]">
            <Heart
              className="h-4 w-4 fill-transparent text-white"
              strokeWidth={1.75}
              aria-hidden
            />
          </div>
        </div>
        <div className="relative min-w-0 flex-1 pr-2 pt-0.5">
          <Button
            type="button"
            aria-label="항목 삭제"
            className="absolute right-0 top-0 z-20 flex h-8 w-8 items-center justify-center rounded-full border-0 bg-transparent text-[var(--app-muted-text)] hover:bg-black/5 focus-visible:bg-black/5"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden />
          </Button>
          <p className="pr-10 text-xs leading-snug text-[var(--app-secondary-text)]">
            {item.category}
            <span className="text-[var(--app-secondary-text)]">
              {" "}
              · {item.departureInner}
            </span>
          </p>
          <p className="mt-1 line-clamp-2 pr-10 text-sm font-bold leading-snug text-[var(--app-primary-text)]">
            {item.title}
          </p>
          {item.subtitleLine ? (
            <p className="mt-1 line-clamp-2 pr-10 text-xs leading-snug text-[var(--app-muted-text)]">
              {item.subtitleLine}
            </p>
          ) : null}
          <p className="mt-2 text-base font-bold text-[var(--app-primary-text)]">
            {item.priceDisplay}
          </p>
        </div>
      </div>
    </div>
  );
}
