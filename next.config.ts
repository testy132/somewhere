import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static: every page is pre-rendered, so it can be served from any CDN (Cloudflare Pages or Vercel).
  output: "export",
  trailingSlash: true,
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
