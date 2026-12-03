import type { NextConfig } from "next";
import path from "path";
import { legacyRedirects, rewrites } from "./lib/paths";

const nextConfig: NextConfig = {
  trailingSlash: true,
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return legacyRedirects.map((item) => ({
      source: item.source,
      destination: item.destination,
      permanent: true,
    }));
  },
  async rewrites() {
    return rewrites;
  },
};

export default nextConfig;
