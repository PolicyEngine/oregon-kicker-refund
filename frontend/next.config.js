/** @type {import('next').NextConfig} */
// Use basePath for production, empty for local dev (set NEXT_PUBLIC_BASE_PATH="" for local)
const basePath = process.env.NEXT_PUBLIC_BASE_PATH === ""
  ? undefined  // No basePath for local dev
  : process.env.NEXT_PUBLIC_BASE_PATH || "/us/oregon-kicker-refund";

const PUBLIC_URL = "https://www.policyengine.org/us/oregon-kicker-refund";
// Vercel sets x-forwarded-host to the requested host, including for proxied
// requests and previews, which have different hosts.
const directVisit = [
  {
    type: "header",
    key: "x-forwarded-host",
    value: "oregon-kicker-refund\\.vercel\\.app",
  },
];

const nextConfig = {
  ...(basePath ? { basePath } : {}),
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "policyengine.org",
        pathname: "/assets/**",
      },
    ],
  },
  async redirects() {
    return [
      // The Vercel host root is outside the base path.
      {
        source: "/",
        basePath: false,
        has: directVisit,
        destination: PUBLIC_URL,
        permanent: true,
      },
      // Send the bare base path straight to the canonical URL without a slash.
      { source: "/", has: directVisit, destination: PUBLIC_URL, permanent: true },
      {
        source: "/:path*",
        has: directVisit,
        destination: `${PUBLIC_URL}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
