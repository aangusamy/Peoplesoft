/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // product pages renamed: AI Studio -> PS Document Generator, psadmin Doctor -> PS Pulse
  async redirects() {
    return [
      { source: "/products/ai-studio", destination: "/products/docgen", permanent: true },
      { source: "/products/doctor", destination: "/products/pulse", permanent: true },
    ];
  },
};

module.exports = nextConfig;
