/**
 * @type {import('next').NextConfig}
 *
 * 개발 중 `GET /_next/static/... 404` 가 새로고침마다 나올 때 흔한 원인:
 * - `next dev` 가 켜진 상태에서 같은 폴더에서 `next build` 가 `.next` 를 덮어씀
 * - 포트 3000 에 예전/다른 앱 프로세스가 남아 있음
 * → `npm run dev:clean` 후 한 개의 dev 만 실행하거나, `next build` 는 dev 종료 뒤 실행.
 */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "loremflickr.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "static.hanatour.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
