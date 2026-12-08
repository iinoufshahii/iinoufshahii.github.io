import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    // __dirname is missing when the config is loaded as ESM (the WASM compiler does that), so fall back to cwd.
    root: path.resolve(typeof __dirname !== "undefined" ? __dirname : process.cwd()),
  },
};

export default nextConfig;
