/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  transpilePackages: ['ai'],
  // Use webpack for both dev and production to avoid Turbopack issues with ai/react
  // Turbopack config - empty to allow webpack config
  turbopack: {},
  // Webpack config for production builds and to handle ai/react module resolution
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      }
    }
    // Ensure ai package is properly resolved
    config.resolve.alias = {
      ...config.resolve.alias,
    }
    return config
  },
}

export default nextConfig
