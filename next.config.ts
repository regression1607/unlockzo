import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Social preview images read these at runtime (creator and drop cards render on demand).
  outputFileTracingIncludes: {
    "/**/opengraph-image": ["./src/assets/fonts/**"],
  },
  // Page 1 of a blog listing lives at the listing's root URL.
  async redirects() {
    return [
      { source: "/blog/page/1", destination: "/blog", permanent: true },
      {
        source: "/blog/category/:category/page/1",
        destination: "/blog/category/:category",
        permanent: true,
      },
    ];
  },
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
