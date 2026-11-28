/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  images: {
    qualities: [70, 75],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "checkpoint-media.b-cdn.net",
      },
        {
        protocol: "https",
        hostname: "pub-5dfa651d68b64572be902bcfec67bb62.r2.dev",
      },
    ],
  },
};

export default nextConfig;