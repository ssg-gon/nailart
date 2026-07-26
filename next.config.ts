import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  // sharp is a native module used by the image-generation route handler.
  serverExternalPackages: ["sharp"],
};

export default nextConfig;
