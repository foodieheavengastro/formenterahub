import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Las fotos ya vienen recortadas y en webp desde public/img.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // Vercel limita el cuerpo de la petición a 4,5 MB; el CV máximo es 4 MB.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
};

export default nextConfig;
