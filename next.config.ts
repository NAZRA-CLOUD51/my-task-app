import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/my-task-app",
  assetPrefix: "/my-task-app/",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
