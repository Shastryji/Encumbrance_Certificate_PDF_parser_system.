/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow PDF worker for react-pdf
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

module.exports = nextConfig;
