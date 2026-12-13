import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  use: {
    baseURL: process.env.PW_URL ?? "http://127.0.0.1:4173",
    ...devices["iPhone 13"],
    ...(process.env.PW_BINARY ? {browserName:"chromium" as const, launchOptions:{executablePath:process.env.PW_BINARY}} : {}),
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL, browserName: "chromium" as const } : {}),
  },
  webServer: process.env.PW_EXTERNAL_SERVER === "1" ? undefined : {
    command: "npm.cmd run dev -- --host 127.0.0.1 --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
  },
});
