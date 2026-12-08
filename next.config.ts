import type { NextConfig } from "next";

const cspDirectives = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-eval'",
    "'unsafe-inline'",
    "https://va.vercel-scripts.com",
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "blob:", "data:", "https://cdn.sanity.io"],
  "font-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'self'", "https://presentasjon.dfweb.no"],
  "connect-src": [
    "'self'",
    "https://api.emailjs.com",
    "https://va.vercel-scripts.com",
  ],
};

const buildCspHeader = (directives: Record<string, string[]>) =>
  Object.entries(directives)
    .map(([key, values]) => `${key} ${values.join(" ")};`)
    .join(" ") + " upgrade-insecure-requests;";

const nextConfig: NextConfig = {
  transpilePackages: ["@portabletext/react"],
  typescript: {
    // Keep Ladle's development-only sources out of Next.js type checking.
    tsconfigPath: "tsconfig.build.json",
  },
  compiler: {
    // Remove console.log in production
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Optimize CSS chunking - merge CSS files to reduce network requests
  experimental: {
    cssChunking: true, // Merge CSS files when possible (default)
    useTypeScriptCli: true, // https://nextjs.org/docs/app/api-reference/config/typescript#using-typescript-7
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/cv2.pdf",
        destination: "/Daniel-Fjeldstad-CV.pdf",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "X-Frame-Options",
            value: "ALLOW-FROM https://presentasjon.dfweb.no",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value: buildCspHeader(cspDirectives),
          },
          { key: "Permissions-Policy", value: "tools=(self)" },
          { key: "Origin-Agent-Cluster", value: "?1" },
        ],
      },
      {
        source: "/prosjekter",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "X-Frame-Options",
            value: "ALLOW-FROM https://presentasjon.dfweb.no",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value: buildCspHeader(cspDirectives),
          },
          { key: "Permissions-Policy", value: "tools=(self)" },
          { key: "Origin-Agent-Cluster", value: "?1" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "ALLOW-FROM https://presentasjon.dfweb.no",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value: buildCspHeader(cspDirectives),
          },
          { key: "Permissions-Policy", value: "tools=(self)" },
          { key: "Origin-Agent-Cluster", value: "?1" },
        ],
      },
    ];
  },
};

export default nextConfig;
