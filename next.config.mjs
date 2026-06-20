import path from "node:path";
import { fileURLToPath } from "node:url";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: false,
  images: {
    // All hero illustrations are inline data: URLs produced by
    // src/lib/calculator-visuals.ts. No external image hosts are referenced
    // anywhere in the app, so no remotePatterns are needed.
    remotePatterns: []
  },
  turbopack: {
    root: projectRoot
  }
};

export default nextConfig;
