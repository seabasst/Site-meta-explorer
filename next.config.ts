import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    // facebookadexplorer.kirimedia.co is closed: every page goes to Genome. /api is
    // left alone so crons, Stripe webhooks and auth callbacks aimed at the old host
    // keep working. Temporary (307) so the host can be reopened.
    return [
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "facebookadexplorer.kirimedia.co" }],
        destination: "https://genome.kirimedia.co/:path",
        permanent: false,
      },
      // Scrollback 2026 lives at /scrollback2026 (landing) and /scrollback2026/[slug]; the earlier names point there.
      { source: "/ads-wrapped", destination: "/scrollback2026", permanent: false },
      { source: "/2026", destination: "/scrollback2026", permanent: false },
      { source: "/2026/:slug", destination: "/scrollback2026/:slug", permanent: false },
    ];
  },
  async rewrites() {
    // genome.kirimedia.co serves the v3 dashboard at its root.
    // Must be beforeFiles: a bare array is afterFiles, which loses to the
    // filesystem route for "/" (src/app/page.tsx) and never fires.
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "host", value: "genome.kirimedia.co" }], destination: "/dashboard/v3" },
      ],
    };
  },
};

export default nextConfig;
