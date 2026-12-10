/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@sinclair/typebox']
  },
  webpack: (config) => {
    config.resolve.alias['@junaikey/soul-archive'] = require('path').resolve(__dirname, '../../src');
    return config;
  }
};

module.exports = nextConfig;
