import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // e2e builds into its own folder, so a build with the frozen clock never ends up in `next start`
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["@events/contract", "@events/repo", "@events/time", "@events/ui"],
  // The schools month became the home page (stage 3.13): an old month link keeps its month and query, the rest lead to the current month
  async redirects() {
    return [
      { source: "/dla-szkol/miesiac/:month", destination: "/:month", permanent: true },
      { source: "/dla-szkol/miesiac", destination: "/", permanent: true },
      { source: "/dla-szkol/:week", destination: "/", permanent: true },
      { source: "/dla-szkol", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
