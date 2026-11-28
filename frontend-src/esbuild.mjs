// Build the Pill Watch panel into the integration's frontend folder. The
// bundle is committed (HACS serves the repo as-is); CI rebuilds and fails if
// it differs from the source.
import { build } from "esbuild";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(
  readFileSync("../custom_components/household_pill_watch/manifest.json", "utf8"),
);
await build({
  entryPoints: ["src/panel.ts"],
  bundle: true,
  format: "esm",
  target: "es2021",
  minify: true,
  legalComments: "none",
  outfile: "../custom_components/household_pill_watch/frontend/household-pill-watch-panel.js",
  banner: { js: `/*! household_pill_watch frontend ${manifest.version} */` },
  define: { __HPW_VERSION__: JSON.stringify(manifest.version) },
});
