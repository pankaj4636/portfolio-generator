import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Don't write AGENTS.md into the project on `next dev`
  agentRules: false
};

export default nextConfig;
