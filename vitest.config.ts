import { webdriverio } from "@vitest/browser-webdriverio";
import type { UserConfig } from "vite";
import { defineConfig } from "vitest/config";

const userConfig: UserConfig = defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    browser: {
      enabled: true,
      headless: true,
      instances: [
        {
          browser: "chrome",
        },
      ],
      provider: webdriverio(),
    },
  },
});

export default userConfig;
