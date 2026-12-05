import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pure SPA: `next build` writes static files to out/ — no Node.js server,
  // no route handlers, no proxy. The only server-side API is NestJS.
  output: "export",
  reactCompiler: true,
  turbopack: {
    // This app is its own root (the repo root only holds dev scripts)
    root: import.meta.dirname,
    rules: {
      // Tailwind only for global stylesheets. `as: "*.css"` would also turn
      // CSS Modules into plain CSS and leave their class map empty.
      "*.css": {
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
