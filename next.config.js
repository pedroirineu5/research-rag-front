const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["localhost"],
  experimental: {
    // Reescreve barrel imports do HeroUI em imports diretos na compilação,
    // evitando carregar a biblioteca inteira no grafo SSR de cada rota (OOM em dev)
    optimizePackageImports: ["@heroui/react"],
  },
  turbopack: {
    resolveAlias: {
      "@": "./",
      "@/components": "./components",
      "@/features": "./features",
      "@/lib": "./lib",
      "@/models": "./models",
      "@/types": "./types",
      "@/utils": "./utils",
      "@/config": "./config",
      "@/hooks": "./hooks",
      "@/stores": "./stores",
      "@/styles": "./styles",
    },
  },
  poweredByHeader: false,
  compress: true,
  generateEtags: true,
  // Image optimization settings
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Security headers for all routes
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
