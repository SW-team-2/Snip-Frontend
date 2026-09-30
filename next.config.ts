import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker 이미지용: 실행에 필요한 파일만 .next/standalone 에 모아 node server.js 로 실행
  output: "standalone",
};

export default nextConfig;
