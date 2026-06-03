import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Try adding it both ways to be safe
  // @ts-ignore
  allowedDevOrigins: ["192.168.1.38", "192.168.1.38:3000"],

  experimental: {
    serverActions: {
      allowedOrigins: ["192.168.1.38:3000", "localhost:3000"],
    },
  },
};

export default nextConfig;