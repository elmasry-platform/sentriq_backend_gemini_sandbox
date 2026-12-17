/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  allowedDevOrigins: ["*.run.app", "localhost", "127.0.0.1"],
  images: {
    unoptimized: true,
  },
}

export default nextConfig
