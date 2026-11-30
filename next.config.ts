import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a production build run without clobbering a running `next dev` (NEXT_DIST_DIR=.next-build).
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
