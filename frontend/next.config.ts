import type { NextConfig } from "next";

/**
 * Next.js configuration for the Duolingo clone.
 * Experimental cacheComponents/Activity route-hiding is kept disabled so transactional
 * lesson sessions and confirmation modals always start fresh on every visit.
 */
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
