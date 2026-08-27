import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep native pg bindings out of the server bundle so Netlify Functions work.
  serverExternalPackages: ["pg"],
  poweredByHeader: false,
};

export default nextConfig;
