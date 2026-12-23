import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export", // plain static files, so GitHub Pages can host it
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};

export default config;
