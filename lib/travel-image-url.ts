/**
 * 여행 분위기 썸네일 URL (로컬 파일 불필요).
 * https://loremflickr.com — 상품 id 기반으로 태그·lock을 바꿔 카드마다 다른 사진.
 * (새로고침해도 같은 id면 같은 이미지 = 캐시·레이아웃에 유리)
 */

const THEMES = [
  "beach",
  "ocean",
  "mountain",
  "temple",
  "tokyo",
  "paris",
  "resort",
  "sailboat",
  "desert",
  "waterfall",
  "village",
  "cruise",
] as const;

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = Math.imul(31, h) + id.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** 바텀시트 케러셀 — 상품 타입별 Lorem Flickr 태그 (가로 400×240 등) */
const CAROUSEL_TAGS = {
  package: [
    "airplane,travel",
    "airport,plane",
    "cruise,vacation",
    "suitcase,travel",
    "resort,beach",
    "city,skyline",
  ],
  hotel: [
    "hotel,lobby",
    "hotel,room",
    "luxury,hotel",
    "hotel,bed",
    "hotel,interior",
    "suite,hotel",
  ],
  localTour: [
    "train,travel",
    "railway,station",
    "ticket,museum",
    "map,tourism",
    "temple,kyoto",
    "bus,tour",
  ],
} as const;

export type CarouselProductImageType = keyof typeof CAROUSEL_TAGS;

/**
 * 케러셀 카드용 가로 썸네일 (타입별 태그 + code 기반 lock).
 * API에서 받은 CDN URL은 호출부에서 그대로 쓰고, 플레이스홀더만 이 함수로 생성하면 됨.
 */
export function carouselWideImageUrlForType(
  productType: CarouselProductImageType,
  code: string,
  width = 400,
  height = 240,
): string {
  const h = hashId(`${productType}:${code}`);
  const tags = CAROUSEL_TAGS[productType];
  const tag = tags[h % tags.length];
  const lock = h % 900_000;
  return `https://loremflickr.com/${width}/${height}/${tag}?lock=${lock}`;
}

/** 썸네일 정사각형 한 변(px) — Lorem Flickr가 리사이즈해서 제공 */
export function travelImageUrlForId(
  id: string,
  edgePx: number = 400,
): string {
  const h = hashId(id);
  const theme = THEMES[h % THEMES.length];
  const lock = h % 900_000;
  return `https://loremflickr.com/${edgePx}/${edgePx}/${theme}?lock=${lock}`;
}
