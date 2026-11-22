import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Vercel limita el cuerpo de la petición a 4,5 MB; el CV máximo es 4 MB.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
};

export default nextConfig;
