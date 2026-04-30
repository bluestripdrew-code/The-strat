/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['prisma', '@prisma/client'],
  experimental: {
    instrumentationHook: true,
  },
}

export default nextConfig
