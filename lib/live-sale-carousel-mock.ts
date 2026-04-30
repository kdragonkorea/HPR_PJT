/**
 * 바텀시트 가로 케러셀 상품 목업 (타입별 API 필드 유지)
 */

import { carouselWideImageUrlForType } from "@/lib/travel-image-url";

export type BottomSheetProductType = "package" | "hotel" | "localTour";

export type LiveSaleCarouselPackage = {
  type: "package";
  code: string;
  title: string;
  price: string;
  image_url: string;
  city: string | null;
  brand: string | null;
  airline: string | null;
  duration: string | null;
};

export type LiveSaleCarouselHotel = {
  type: "hotel";
  code: string;
  /** 화면 제목 (API: hotelNameKo) */
  title: string;
  price: string;
  image_url: string;
  cityNm: string | null;
  hotelGrade: string | null;
  stayType: string | null;
  features: string | null;
};

export type LiveSaleCarouselLocalTour = {
  type: "localTour";
  code: string;
  title: string;
  price: string;
  image_url: string;
  city: string | null;
  category: string | null;
};

export type LiveSaleCarouselItem =
  | LiveSaleCarouselPackage
  | LiveSaleCarouselHotel
  | LiveSaleCarouselLocalTour;

/** type → 이미지 좌상단 뱃지 문구 */
export function typeLabelForCarousel(
  type: BottomSheetProductType,
): string {
  switch (type) {
    case "package":
      return "패키지";
    case "hotel":
      return "호텔";
    case "localTour":
      return "입장권";
    default:
      return type;
  }
}

/** CDN 등 외부 이미지는 유지, Lorem Flickr 목업은 상품 타입에 맞는 태그 URL로 통일 */
export function carouselDisplayImageUrl(item: LiveSaleCarouselItem): string {
  const u = item.image_url.trim();
  if (
    u.includes("static.hanatour.com") ||
    u.includes("devimage.hanatour.com") ||
    u.includes("image.hanatour.com")
  ) {
    return u;
  }
  return carouselWideImageUrlForType(item.type, item.code, 400, 240);
}

export const liveSaleCarouselMock: LiveSaleCarouselItem[] = [
  {
    type: "package",
    code: "JOB1382603037CW",
    title:
      "오사카 자유여행 3일 #WBF난바모토마치호텔 #시내중심숙박 #트윈룸",
    price: "449,900원",
    image_url:
      "https://loremflickr.com/400/240/osaka,japan?lock=1382603037",
    city: "오사카",
    brand: null,
    airline: "제주항공",
    duration: "3일",
  },
  {
    type: "hotel",
    code: "G07502",
    title: "스위소텔 난카이 오사카 / 난바역 호텔",
    price: "313594원",
    image_url: "https://loremflickr.com/400/240/hotel,osaka?lock=7502",
    cityNm: "오사카",
    hotelGrade: "5",
    stayType: "호텔",
    features: "#난바역인근 · #실내수영장",
  },
  {
    type: "localTour",
    code: "MHJ-PRD449BBSTGS",
    title: "[일본] JR 전국 패스 7일권/14일권/21일권",
    price: "468335원",
    image_url:
      "https://static.hanatour.com/product/2019/10/23/13098g8egd/medium.jpg",
    city: "오사카,도쿄,후쿠오카,삿포로,교토,고베,나라,나고야",
    category: "입장권/패스",
  },
  {
    type: "package",
    code: "JOB1382603038CW",
    title: "[후쿠오카] 규슈 온천 4일 #료칸체험 #유후인",
    price: "729,000원~",
    image_url: "https://loremflickr.com/400/240/onsen,mountain?lock=1382603038",
    city: "후쿠오카",
    brand: "하나투어",
    airline: "대한항공",
    duration: "4일",
  },
  {
    type: "hotel",
    code: "G07503",
    title: "그랜비아 오사카 / JR 오사카역 연결",
    price: "289000원",
    image_url: "https://loremflickr.com/400/240/city,night?lock=7503",
    cityNm: "오사카",
    hotelGrade: "4",
    stayType: "호텔",
    features: "#JR직결 · #조식선택",
  },
  {
    type: "localTour",
    code: "MHJ-PRD449BBSTGT",
    title: "[교토] 기요미즈데라 입장권",
    price: "12000원",
    image_url: "https://loremflickr.com/400/240/temple,kyoto?lock=449449",
    city: "교토",
    category: "입장권",
  },
  {
    type: "package",
    code: "JOB1382603039CW",
    title: "[도쿄] 자유여행 5일 #시부야 중심 숙박",
    price: "899,000원~",
    image_url: "https://loremflickr.com/400/240/tokyo,shibuya?lock=1382603039",
    city: "도쿄",
    brand: null,
    airline: "아시아나항공",
    duration: "5일",
  },
  {
    type: "hotel",
    code: "G07504",
    title: "호텔 그레이서리 신주쿠",
    price: "412000원",
    image_url: "https://loremflickr.com/400/240/shinjuku?lock=7504",
    cityNm: "도쿄",
    hotelGrade: "4",
    stayType: "호텔",
    features: "#신주쿠역도보",
  },
  {
    type: "localTour",
    code: "MHJ-PRD449BBSTGU",
    title: "[후쿠오카] 유후인 버스투어 1일",
    price: "89000원",
    image_url: "https://loremflickr.com/400/240/yufuin?lock=449450",
    city: "후쿠오카",
    category: "현지투어",
  },
  {
    type: "package",
    code: "JOB1382603040CW",
    title: "[삿포로] 겨울 페스티벌 4일 #스키 옵션",
    price: "1,190,000원~",
    image_url: "https://loremflickr.com/400/240/sapporo,snow?lock=1382603040",
    city: "삿포로",
    brand: null,
    airline: "진에어",
    duration: "4일",
  },
];
