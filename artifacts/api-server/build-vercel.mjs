// Bundles the Express app into ONE self-contained file: <repo>/api/index.mjs
// Vercel turns every file in /api into a serverless function.
// The bundle is committed on purpose so a deploy never depends on build order.
// Regenerate after changing API code:  pnpm --filter @workspace/api-server run build:vercel
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../api/index.mjs");

await build({
  entryPoints: [path.resolve(here, "src/vercel.ts")],
  outfile: out,
  platform: "node",
  target: "node20",
  bundle: true,
  format: "esm",
  logLevel: "info",
  external: ["pg-native"],
  // CJS deps (express, pg, ...) use require() and __dirname inside an ESM bundle
  banner: {
    js: `import { createRequire as __cr } from "node:module"; import __p from "node:path"; import { fileURLToPath as __f } from "node:url";
const require = __cr(import.meta.url); const __filename = __f(import.meta.url); const __dirname = __p.dirname(__filename);`,
  },
});
