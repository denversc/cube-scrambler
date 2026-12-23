import { webdriverio } from "@vitest/browser-webdriverio";
import type { UserConfig } from "vite";
import { defineConfig } from "vitest/config";

const userConfig: UserConfig = defineConfig({
  test: {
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
