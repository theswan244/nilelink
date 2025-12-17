/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@nilelink/shared', '@nilelink/types', '@nilelink/config'],
  i18n: {
    locales: ['en-US', 'ar-SA', 'ar-EG'],
    defaultLocale: 'en-US',
    localeDetection: true,
  },
  experimental: {
    serverActions: true,
  },
};

module.exports = nextConfig;

