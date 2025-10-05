/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@seller-chat/types'],
  env: {
    NEXT_PUBLIC_CHAT_API_URL: process.env.NEXT_PUBLIC_CHAT_API_URL || 'http://localhost:3001',
    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3003',
    NEXT_PUBLIC_AI_API_URL: process.env.NEXT_PUBLIC_AI_API_URL || 'http://localhost:3004',
    NEXT_PUBLIC_INTEGRATION_API_URL: process.env.NEXT_PUBLIC_INTEGRATION_API_URL || 'http://localhost:3005',
  },
};

module.exports = nextConfig;
