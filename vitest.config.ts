/// <reference types="vitest" />
import { defineConfig } from "vitest/config";
import { mergeConfig } from "vite";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      unstubEnvs: true,
      unstubGlobals: true,
      environment: "jsdom",
      setupFiles: ["./src/test/setupTests.ts"],
      include: ["src/**/*.{test,spec}.{ts,tsx}"],
      exclude: ["node_modules", "dist"],
      mockReset: true,
      clearMocks: true,
      restoreMocks: true,
      coverage: {
        thresholds: {
          lines: 80,
          functions: 80,
          branches: 80,
          statements: 80,
        },
        provider: "v8",
        reporter: ["text", "json", "html", "lcov"],
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/test/",
          "**/*.d.ts",
          "**/*.config.{js,ts}",
          "**/index.{js,ts}",
          "src/main.tsx",
          "src/vite-env.d.ts",
          "src/types/**",
          "src/assets/**",
          "**/utils/constants/**",
          "**/interfaces/**",
        ],
      },
    },
  })
);
