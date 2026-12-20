import path from "node:path";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

const root = import.meta.dirname;
const fromRoot = (p: string) => path.resolve(root, p);

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Specific entries come first, because the first match wins.
    alias: [
      {
        find: /^@portabletext\/react$/,
        replacement: fromRoot("src/__mocks__/portabletext-react.tsx"),
      },
      // Next.js provides "server-only" at build time; the package isn't installed, so tests get an empty module.
      {
        find: /^server-only$/,
        replacement: fromRoot("src/__mocks__/server-only.ts"),
      },
      { find: /^src\/utils$/, replacement: fromRoot("src/__mocks__/utils.ts") },
      { find: /^@\//, replacement: `${fromRoot("src")}/` },
      { find: /^src\//, replacement: `${fromRoot("src")}/` },
    ],
  },
  test: {
    coverage: {
      provider: "v8",
      // Components, API routes and structured data are covered by the test suite.
      include: [
        "src/components/**/*.{js,jsx,ts,tsx}",
        "src/app/api/**/*.{js,ts}",
        "src/lib/structuredData.ts",
      ],
      exclude: [
        "src/components/Animations/MatrixDome.component.{js,jsx,ts,tsx}",
        "src/components/Animations/types/**",
      ],
      // json-summary feeds coverage tooling; lcov is uploaded to Codecov.
      reporter: ["clover", "json", "json-summary", "lcov", "text"],
      // Floor measured on 2026-11-12, rounded down. Raise it when coverage improves; never lower it.
      thresholds: {
        statements: 99,
        branches: 91,
        functions: 98,
        lines: 99,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          environment: "jsdom",
          globals: true,
          setupFiles: ["./vitest.setup.ts"],
          include: ["src/**/*.{test,spec}.{js,jsx,ts,tsx}"],
          exclude: [...configDefaults.exclude, "src/e2e/**"],
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(import.meta.dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
