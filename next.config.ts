import type { NextConfig } from 'next';

// Static export (design D1): every page is pre-built HTML in out/, served by Cloudflare Pages. Signed-in pages are
// rendered in the browser (OD-43), so no server is needed. Security headers live in public/_headers and the
// per-page Content-Security-Policy is added after the build by scripts/csp.ts (design D4).
const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  // A static export has no image server; images are pre-sized files (design D12).
  images: { unoptimized: true },
  // /about is served from about.html, as Cloudflare Pages does by default.
  trailingSlash: false,
};

export default nextConfig;
