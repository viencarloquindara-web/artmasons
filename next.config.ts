import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

// Ensure Turbopack treats the folder containing this config as the project root.
// This fixes cases where Next.js incorrectly infers the root as `/app` and then
// fails to resolve `next/package.json`.
const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: configDir,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  // Ensure AI web readers & search crawlers always receive full synchronous SSR HTML without Suspense streaming placeholders
  htmlLimitedBots: /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|OAI-SearchBot|ChatGPT-User|GPTBot|ClaudeBot|Claude-Web|anthropic-ai|PerplexityBot|Perplexity-User|Bytespider|CCBot/i,
  // Production optimizations
  poweredByHeader: false,
  compress: true,
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self' https://flagcdn.com https://cdn.jsdelivr.net; img-src * data:; script-src 'none'; sandbox;",
    qualities: [75, 85, 90],
    // Set unoptimized to false to enable Next.js image optimization with WebP/AVIF
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },
  // Security and route-scoped cache headers
  async headers() {
    const noStoreHeaders = [
      {
        key: 'Cache-Control',
        value: 'no-cache, no-store, must-revalidate',
      },
      {
        key: 'Pragma',
        value: 'no-cache',
      },
      {
        key: 'Vercel-CDN-Cache-Control',
        value: 'no-store',
      },
    ];

    const staticAssetHeaders = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=31536000, immutable',
      },
    ];

    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/consultancy/:path*',
        headers: staticAssetHeaders,
      },
      {
        source: '/image/:path*',
        headers: staticAssetHeaders,
      },
      {
        source: '/popular-art/:path*',
        headers: staticAssetHeaders,
      },
      {
        source: '/video/:path*',
        headers: staticAssetHeaders,
      },
      {
        source: '/artmasons_logo.webp',
        headers: staticAssetHeaders,
      },
      {
        source: '/api/admin/:path*',
        headers: noStoreHeaders,
      },
      {
        source: '/api/create-checkout-session',
        headers: noStoreHeaders,
      },
      {
        source: '/api/create-payment-intent',
        headers: noStoreHeaders,
      },
      {
        source: '/api/order-status',
        headers: noStoreHeaders,
      },
      {
        source: '/api/stripe-webhook',
        headers: noStoreHeaders,
      },
      {
        source: '/api/request-consultation',
        headers: noStoreHeaders,
      },
      {
        source: '/api/request-quote',
        headers: noStoreHeaders,
      },
      {
        source: '/api/send-invoice',
        headers: noStoreHeaders,
      },
      {
        source: '/api/send-order-confirmation',
        headers: noStoreHeaders,
      },
      {
        source: '/api/send-shipment-confirmation',
        headers: noStoreHeaders,
      },
      {
        source: '/api/subscribe-newsletter',
        headers: noStoreHeaders,
      },
      {
        source: '/admin/:path*',
        headers: noStoreHeaders,
      },
      {
        source: '/cart',
        headers: noStoreHeaders,
      },
      {
        source: '/checkout/:path*',
        headers: noStoreHeaders,
      },
    ];
  },
};

export default nextConfig;
