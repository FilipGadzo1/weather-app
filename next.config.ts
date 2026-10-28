import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tessera ships ESM-only. Next bundles it fine without this, but next/jest reads this list
  // to stop ignoring the package in transformIgnorePatterns, so Jest can import it.
  transpilePackages: ['@tessera/ui'],
  experimental: {
    // Import only the Tessera modules actually used from its barrel export.
    optimizePackageImports: ['@tessera/ui'],
    staleTimes: {
      dynamic: 0,
    },
  },
};

export default nextConfig;
