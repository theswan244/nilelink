/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@nilelink/shared', '@nilelink/types', '@nilelink/config', '@nilelink/ui'],
  i18n: {
    locales: ['en-US', 'ar-SA', 'ar-EG'],
    defaultLocale: 'en-US',
    localeDetection: true,
  },
  experimental: {
    serverActions: true,
  },
  // Allow access from subdomains
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: process.env.CORS_ORIGIN || '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT',
          },
        ],
      },
    ];
  },
  // Environment variables
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://api.nilelink.app:4000',
    NEXT_PUBLIC_ENV: process.env.NODE_ENV || 'development',
  },
};

module.exports = nextConfig;

