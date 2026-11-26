/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@keystar/ui',
    '@keystatic/core',
    '@react-stately/combobox',
    '@plasmicapp/react-web',
    '@plasmicapp/loader-nextjs',
    '@plasmicapp/host',
  ],
  agentRules: false,
  experimental: {
    reactDebugChannel: false, /** MUST DISABLE FOR PLASMIC TO LOAD */
    optimizePackageImports: ['@tabler/icons-react'],
  },
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/plasmic-host',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://studio.plasmic.app https://plasmic.app https://*.plasmic.app",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
