import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const ANALYTICS_ORIGIN = "https://analytics.crisvega.dev";
const isDev = process.env.NODE_ENV !== "production";
const scriptSrc = isDev
  ? `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${ANALYTICS_ORIGIN}`
  : `script-src 'self' 'unsafe-inline' ${ANALYTICS_ORIGIN}`;

function buildContentSecurityPolicy(connectSrc: string) {
  return [
    "default-src 'self'",
    // 'unsafe-inline' required for Next.js runtime + inline JSON-LD (SSG).
    // Site has no auth, no user-generated content, so residual XSS risk is minimal.
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    connectSrc,
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "manifest-src 'self'",
    // Only in production: over plain-HTTP dev (e.g. http://<ip>:3024), this directive
    // upgrades every subresource to https:// and breaks CSS/JS loading entirely.
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

// Tools run 100% in the browser, so pages may only talk to this origin and the analytics
// server. The browser blocks any other request, even one added to the code by mistake.
const ContentSecurityPolicy = buildContentSecurityPolicy(
  `connect-src 'self' ${ANALYTICS_ORIGIN}`,
);

// API Request Builder is the one tool whose job is to send requests where the user says.
// Keep this slug in sync with API_TOOL_SLUG in src/tools/api-request/network-policy.ts.
const API_TOOL_SLUG = "api-request-builder";
const ApiToolContentSecurityPolicy = buildContentSecurityPolicy(
  `connect-src 'self' ${ANALYTICS_ORIGIN} https: http:`,
);

const PermissionsPolicy = [
  "accelerometer=()",
  "autoplay=()",
  "camera=()",
  "display-capture=()",
  "encrypted-media=()",
  "fullscreen=(self)",
  "geolocation=()",
  "gyroscope=()",
  "magnetometer=()",
  "microphone=()",
  "midi=()",
  "payment=()",
  "picture-in-picture=()",
  "publickey-credentials-get=()",
  "screen-wake-lock=()",
  "sync-xhr=()",
  "usb=()",
  "xr-spatial-tracking=()",
  "interest-cohort=()",
].join(", ");

const securityHeaders = buildSecurityHeaders(ContentSecurityPolicy);
const apiToolSecurityHeaders = buildSecurityHeaders(ApiToolContentSecurityPolicy);

function buildSecurityHeaders(csp: string) {
  return [
    { key: "Content-Security-Policy", value: csp },
    {
      key: "Strict-Transport-Security",
      // 1 year + subdomains + preload. Update Cloudflare dashboard to match.
      value: "max-age=31536000; includeSubDomains; preload",
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: PermissionsPolicy },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    { key: "X-DNS-Prefetch-Control", value: "on" },
  ];
}

const imageSecurityHeaders = [
  ...securityHeaders.filter((h) => h.key !== "Cross-Origin-Resource-Policy"),
  { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
  { key: "Access-Control-Allow-Origin", value: "*" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: "standalone",
  // Force non-streamed metadata so OG/Twitter/link tags are rendered in <head>.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }, ...securityHeaders],
      },
      {
        source: "/:path*\\.(png|jpg|jpeg|webp|avif|gif|svg|ico)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          ...imageSecurityHeaders,
        ],
      },
      {
        source:
          `/((?!api|_next/static|_next/image|favicon.ico|(?:es/)?${API_TOOL_SLUG}(?:/|$)|.*\\.(?:png|jpg|jpeg|webp|avif|gif|svg|ico)$).*)`,
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" },
          ...securityHeaders,
        ],
      },
      ...[`/${API_TOOL_SLUG}`, `/es/${API_TOOL_SLUG}`].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" },
          ...apiToolSecurityHeaders,
        ],
      })),
    ];
  },
};

export default withNextIntl(nextConfig);
