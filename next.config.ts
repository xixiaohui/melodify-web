import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@melodify/dsl", "@melodify/db"],
}

export default nextConfig
