import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Plain static files in /out: can be hosted anywhere.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // This app lives inside the main 98auto repo but is independent of it.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
