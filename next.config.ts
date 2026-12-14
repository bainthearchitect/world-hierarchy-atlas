import type { NextConfig } from 'next';

/**
 * Static export: the whole atlas is prerendered to `out/` so it can be served
 * from any static host or opened offline with `npm start`.
 */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
