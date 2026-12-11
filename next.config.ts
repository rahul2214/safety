import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Standalone mode is only needed for self-hosted container / Docker deployments.
  // On Vercel, Vercel natively handles serverless function packaging and onBuildComplete
  // fails with ENOENT for next-server.js.nft.json when standalone is forced.
  output: process.env.VERCEL ? undefined : 'standalone',
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // next/image is not used with remote sources; no remotePatterns so the
    // image optimizer cannot be abused as an open proxy (SEC-03).
  },
  // Files in public/ (logo, favicons, app icons, manifest) have no content hash in their
  // names, so Next serves them with max-age=0 and browsers re-check them on every visit.
  // Let browsers and the CDN keep them for a day and refresh quietly for a week after.
  // Hashed build output under /_next/static is already cached for a year by Next itself.
  async headers() {
    const staticAsset = [
      { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
    ];
    return [
      {
        // Listed by name so nothing under /_next or any page route is affected.
        source:
          '/:file(favicon\\.ico|favicon-16x16\\.png|favicon-32x32\\.png|favicon-48x48\\.png|apple-touch-icon\\.png|icon\\.png|icon\\.svg|icon-192\\.png|icon-512\\.png|logo\\.png|logo\\.svg|logo\\.webp|logo-shield\\.png|logo-shield\\.webp|manifest\\.json)',
        headers: staticAsset,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/safety',
        destination: '/safety-measures',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
