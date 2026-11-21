import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // e2e builds into its own folder, so a build with the frozen clock never ends up in `next start`
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["@events/contract", "@events/repo", "@events/time", "@events/ui"],
};

export default nextConfig;
