import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  redirects: async () => [
    { source: "/saju/saju_ehon/:path*", destination: "/saju/kunghap_ehon/:path*", permanent: true },
    { source: "/saju/saju_gyeolhon/:path*", destination: "/saju/kunghap_gyeolhon/:path*", permanent: true },
    { source: "/saju/saju_imshin/:path*", destination: "/saju/kunghap_imshin/:path*", permanent: true },
    { source: "/saju/jeongtong/:path*", destination: "/saju/saju_jeongtong/:path*", permanent: true },
  ],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
  headers: async () => [
    {
      source: "/media/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
    },
    {
      // 메타 광고 관리자에서 소재 이미지를 불러올 수 있게 허용 (광고용 공개 이미지)
      source: "/ad-creatives/:path*",
      headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
    },
  ],
};

export default config;
