/**
 * Static export so the app can be hosted on GitHub Pages (or any static host).
 * BASE_PATH is set by the deploy workflow to "/<repo-name>"; locally it is empty.
 * @type {import('next').NextConfig}
 */
const basePath = process.env.BASE_PATH || "";

const nextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
