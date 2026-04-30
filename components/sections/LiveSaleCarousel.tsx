"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { SheetNoteBlockAnchor } from "@/components/recent/SheetNoteBlockAnchor";
import {
  personalCopyBodyTextClass,
  personalCopyTitleClass,
} from "@/lib/personal-copy-typography";
import type { RecentCopyOption } from "@/lib/recent-copy-types";
import {
  carouselDisplayImageUrl,
  liveSaleCarouselMock,
  typeLabelForCarousel,
  type LiveSaleCarouselItem,
} from "@/lib/live-sale-carousel-mock";
import {
  getRecentGreetingForVisit,
  RECENT_VISIT_GREETING_FALLBACK,
} from "@/lib/recent-greeting-messages";
import {
  buildSubtitleWithGreeting,
  getFirstRecommendBlockCopy,
} from "@/lib/recent-sheet-copy";

const CARD_IMG_W = 400;
const CARD_IMG_H = 240;

/** 각 타이틀·서브타이틀 블록 아래 캐러셀에 노출할 상품 수 */
const CAROUSEL_PRODUCT_COUNT = 10;

const CAROUSEL_ITEMS: LiveSaleCarouselItem[] = liveSaleCarouselMock.slice(
  0,
  CAROUSEL_PRODUCT_COUNT,
);

const COPY_BLOCK_1_TITLE = "지난 주 후쿠오카를 검색하셨군요!";
const COPY_BLOCK_1_SUB =
  "후쿠오카 내 효율적인 이동 수단과 유럽 3개국 패키지 상품의 가격 및 구성을 비교하며, 여행의 실용성과 만족도를 동시에 추구하는 중이시군요. 상품을 추천해드릴까요?";

const COPY_BLOCK_2_TITLE = "좀전에 찾아보신 후쿠오카 에어텔 상품!";
const COPY_BLOCK_2_SUB =
  "후쿠오카 에어텔 상품을 찾아보셨군요. 이 상품을 본 사용자들은 특히 30대 남성들이 함께 같이 본 상품들을 추천해드립니다. 고객님과 비슷한 또래의 고객님들이 많이 찾아본 상품들도 참고해보세요.";

type LiveSaleCarouselProps = {
  /** 홈 드롭다운에서 선택한 타이틀·서브타이틀 (`outputdata.csv` 기반) — 맨 위 블록 */
  copy?: RecentCopyOption | null;
  /** 추천 데이터 로딩 완료 전에는 스켈레톤만 표시 */
  contentReady: boolean;
  /**
   * 바텀시트 확장 모드: 피크 영역에 이미 첫 타이틀·서브가 있으므로
   * 첫 블록 텍스트는 생략하고 캐러셀만 노출
   */
  leadCopyShownExternally?: boolean;
};

function joinMeta(parts: (string | null | undefined)[]): string {
  return parts
    .map((p) => (typeof p === "string" ? p.trim() : p))
    .filter((p): p is string => Boolean(p && p.length > 0))
    .join(" · ");
}

function CarouselMetaLines({ item }: { item: LiveSaleCarouselItem }) {
  if (item.type === "package") {
    const line = joinMeta([
      item.city,
      item.brand,
      item.airline,
      item.duration,
    ]);
    return line ? (
      <p className="mt-1.5 text-xs leading-relaxed text-[var(--app-secondary-text)]">
        {line}
      </p>
    ) : null;
  }

  if (item.type === "hotel") {
    const grade =
      item.hotelGrade != null && item.hotelGrade !== ""
        ? `${item.hotelGrade}성`
        : null;
    const line = joinMeta([
      item.cityNm,
      grade,
      item.stayType,
      item.features,
    ]);
    return line ? (
      <p className="mt-1.5 text-xs leading-relaxed text-[var(--app-secondary-text)]">
        {line}
      </p>
    ) : null;
  }

  const line = joinMeta([item.city, item.category]);
  return line ? (
    <p className="mt-1.5 text-xs leading-relaxed text-[var(--app-secondary-text)]">
      {line}
    </p>
  ) : null;
}

function CarouselStripSkeleton() {
  return (
    <div className="mt-8 min-w-0 -mx-[var(--app-gutter-x)] px-[var(--app-gutter-x)]">
      <ul className="flex w-max gap-4 pb-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <li key={i} className="w-[260px] shrink-0 sm:w-[272px]">
            <div className="w-full overflow-hidden rounded-2xl bg-[var(--app-timeline)]/60 ring-1 ring-black/[0.04]">
              <div className="aspect-[5/3] w-full animate-pulse bg-neutral-200/80" />
              <div className="space-y-2 px-4 py-3">
                <div className="h-4 w-[92%] animate-pulse rounded bg-neutral-200/90" />
                <div className="h-4 w-[66%] animate-pulse rounded bg-neutral-200/80" />
                <div className="h-5 w-1/3 animate-pulse rounded bg-neutral-200/90" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlockSkeleton({ withTitle = true }: { withTitle?: boolean }) {
  return (
    <section className="space-y-3">
      {withTitle ? (
        <>
          <div className="h-6 w-[92%] animate-pulse rounded-md bg-neutral-200/85" />
          <div className="h-4 w-full animate-pulse rounded-md bg-neutral-200/70" />
          <div className="h-4 w-[88%] animate-pulse rounded-md bg-neutral-200/65" />
        </>
      ) : null}
      <CarouselStripSkeleton />
    </section>
  );
}

function ProductCarouselStrip({ items }: { items: LiveSaleCarouselItem[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollLeft = 0;
  }, []);

  return (
    <div
      ref={scrollerRef}
      className="mt-8 min-w-0 -mx-[var(--app-gutter-x)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] scroll-pl-[var(--app-gutter-x)] scroll-pr-[var(--app-gutter-x)] pb-2 pt-1"
    >
      <ul className="flex w-max gap-4 pb-2 pl-[var(--app-gutter-x)] pr-[var(--app-gutter-x)]">
        {items.map((item) => (
          <li
            key={item.code}
            className="w-[260px] shrink-0 snap-start sm:w-[272px]"
          >
            <article className="w-full overflow-hidden rounded-2xl bg-[var(--app-surface)] shadow-[0_4px_20px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06]">
              <div className="relative aspect-[5/3] w-full overflow-hidden rounded-t-2xl bg-[var(--app-timeline)]">
                <Image
                  src={carouselDisplayImageUrl(item)}
                  alt=""
                  width={CARD_IMG_W}
                  height={CARD_IMG_H}
                  sizes="(max-width: 390px) 72vw, 272px"
                  unoptimized
                  className="h-full w-full object-cover"
                />
                <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white backdrop-blur-[2px]">
                  {typeLabelForCarousel(item.type)}
                </span>
              </div>
              <div className="w-full px-4 pb-3.5 pt-2">
                <h3 className="line-clamp-2 min-h-[calc(2*0.875rem*1.375)] text-sm font-bold leading-[1.375] text-[var(--app-primary-text)]">
                  {item.title}
                </h3>
                <CarouselMetaLines item={item} />
                <p className="mt-1.5 text-base font-bold leading-tight text-[var(--app-primary-text)]">
                  {item.price}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LiveSaleCarousel({
  copy,
  contentReady,
  leadCopyShownExternally = false,
}: LiveSaleCarouselProps) {
  const { title: personalizedTitle, subtitleBody: personalizedSubtitleBody } =
    getFirstRecommendBlockCopy(copy);

  const [visitGreeting, setVisitGreeting] = useState("");
  useLayoutEffect(() => {
    try {
      setVisitGreeting(getRecentGreetingForVisit(new Date()));
    } catch {
      setVisitGreeting(RECENT_VISIT_GREETING_FALLBACK);
    }
  }, []);

  if (!contentReady) {
    return (
      <div className="w-full min-w-0" role="region" aria-label="맞춤 추천 로딩 중">
        <div className="space-y-10 px-[var(--app-gutter-x)] pb-2 pt-1" aria-busy="true">
          {leadCopyShownExternally ? (
            <BlockSkeleton withTitle={false} />
          ) : (
            <BlockSkeleton />
          )}
          <BlockSkeleton />
          <BlockSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0" role="region" aria-label="맞춤 추천">
      <div className="space-y-10 px-[var(--app-gutter-x)] pb-2 pt-1">
        {/* 1. 최상단: 개인화 타이틀·서브 + 캐러셀 10 */}
        <section aria-labelledby="copy-block-personalized-title">
          {leadCopyShownExternally ? (
            <h2 id="copy-block-personalized-title" className="sr-only">
              맞춤 추천 상품
            </h2>
          ) : (
            <SheetNoteBlockAnchor noteIndex={2}>
              <h2
                id="copy-block-personalized-title"
                className={personalCopyTitleClass}
              >
                {personalizedTitle}
              </h2>
            </SheetNoteBlockAnchor>
          )}
          {leadCopyShownExternally ? null : (
            <SheetNoteBlockAnchor
              noteIndex={3}
              className="mt-3"
              pinRowClassName="items-start pt-0.5"
            >
              <p className={personalCopyBodyTextClass} suppressHydrationWarning>
                {buildSubtitleWithGreeting(
                  visitGreeting,
                  personalizedSubtitleBody,
                )}
              </p>
            </SheetNoteBlockAnchor>
          )}
          <SheetNoteBlockAnchor noteIndex={4} pinRowClassName="mt-8 items-start pt-1">
            <ProductCarouselStrip items={CAROUSEL_ITEMS} />
          </SheetNoteBlockAnchor>
        </section>

        {/* 2. 중간: 후쿠오카 검색 카피 + 캐러셀 10 */}
        <section aria-labelledby="copy-block-fukuoka-search-title">
          <SheetNoteBlockAnchor noteIndex={5}>
            <h3
              id="copy-block-fukuoka-search-title"
              className={personalCopyTitleClass}
            >
              {COPY_BLOCK_1_TITLE}
            </h3>
          </SheetNoteBlockAnchor>
          <SheetNoteBlockAnchor
            noteIndex={6}
            className="mt-3"
            pinRowClassName="items-start pt-0.5"
          >
            <p className={personalCopyBodyTextClass}>{COPY_BLOCK_1_SUB}</p>
          </SheetNoteBlockAnchor>
          <SheetNoteBlockAnchor
            noteIndex={7}
            pinRowClassName="mt-8 items-start pt-1"
          >
            <ProductCarouselStrip items={CAROUSEL_ITEMS} />
          </SheetNoteBlockAnchor>
        </section>

        {/* 3. 하단: 에어텔 카피 + 캐러셀 10 */}
        <section aria-labelledby="copy-block-fukuoka-airtel-title">
          <SheetNoteBlockAnchor noteIndex={8}>
            <h3
              id="copy-block-fukuoka-airtel-title"
              className={personalCopyTitleClass}
            >
              {COPY_BLOCK_2_TITLE}
            </h3>
          </SheetNoteBlockAnchor>
          <SheetNoteBlockAnchor
            noteIndex={9}
            className="mt-3"
            pinRowClassName="items-start pt-0.5"
          >
            <p className={personalCopyBodyTextClass}>{COPY_BLOCK_2_SUB}</p>
          </SheetNoteBlockAnchor>
          <SheetNoteBlockAnchor
            noteIndex={10}
            pinRowClassName="mt-8 items-start pt-1"
          >
            <ProductCarouselStrip items={CAROUSEL_ITEMS} />
          </SheetNoteBlockAnchor>
        </section>
      </div>
    </div>
  );
}
