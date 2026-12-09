import os from "node:os"
import path from "node:path"
import { defineConfig, devices } from "@playwright/test"

const PORT = Number(process.env.E2E_PORT || 3200)
/** The diagram store of the test server (lib/diagram-store.ts) */
export const E2E_STORE_DIR = path.join(os.tmpdir(), "auto-draw-io-e2e-store")

/**
 * End-to-end tests of the canvas against the standalone build, with the
 * chat API mocked in the browser (no model calls). Run `npm run build` first.
 */
export default defineConfig({
    testDir: "tests/e2e",
    globalSetup: "./tests/e2e/global-setup.ts",
    timeout: 60_000,
    // One app instance; tests share its in-memory state only via the browser
    fullyParallel: false,
    workers: 1,
    reporter: [["list"]],
    use: {
        baseURL: `http://localhost:${PORT}`,
        viewport: { width: 1400, height: 900 },
        trace: "retain-on-failure",
    },
    // The installed stable Chrome, not the Chromium build pinned to this Playwright
    // version: the app targets current browsers. PW_CHANNEL=chromium for the bundled one.
    projects: [
        {
            name: "chrome",
            use: {
                ...devices["Desktop Chrome"],
                channel: process.env.PW_CHANNEL || "chrome",
            },
        },
    ],
    webServer: {
        command: "node scripts/serve-standalone.mjs",
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        env: {
            PORT: String(PORT),
            // The model is mocked; no access code, no provider credentials
            ACCESS_CODE: "",
            AI_PROVIDER: "bedrock",
            DIAGRAM_STORE_DIR: E2E_STORE_DIR,
            // Tool results carry links, as in production
            APP_BASE_URL: `http://localhost:${PORT}`,
            // Server-side PNGs (lib/diagram-render.ts) on the same stable Chrome
            CHROMIUM_PATH:
                process.env.CHROMIUM_PATH || "/usr/bin/google-chrome",
        },
    },
})
