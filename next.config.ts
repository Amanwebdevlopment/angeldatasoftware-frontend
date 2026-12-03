import type { NextConfig } from 'next';

const publicApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const backendProxyTarget =
  process.env.BACKEND_PROXY_TARGET || 'https://api.cloudserver.services/api';

const nextConfig: NextConfig = {
  async rewrites() {
    // Absolute API URL = browser talks to backend directly (local/dev/prod HTTPS).
    if (publicApiUrl.startsWith('http')) {
      return [];
    }
    // Relative /api = same-origin proxy (optional fallback).
    return [
      {
        source: '/api/:path*',
        destination: `${backendProxyTarget.replace(/\/$/, '')}/:path*`,
      },
    ];
  },
};

export default nextConfig;
