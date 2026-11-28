// UI tests in real (headless) Chromium. Uses the system browser, so no
// Playwright browser download: set CHROMIUM_PATH to override.
import { esbuildPlugin } from "@web/dev-server-esbuild";
import { playwrightLauncher } from "@web/test-runner-playwright";

export default {
  files: "test/**/*.test.ts",
  nodeResolve: true,
  plugins: [esbuildPlugin({ ts: true, tsconfig: "tsconfig.json" })],
  browsers: [
    playwrightLauncher({
      product: "chromium",
      launchOptions: {
        executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
        args: ["--no-sandbox"],
      },
    }),
  ],
  testFramework: { config: { timeout: 5000 } },
};
