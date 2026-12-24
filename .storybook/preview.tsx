import { definePreview } from "@storybook/nextjs-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { sb } from "storybook/test";

import "@/app/globals.css";
import "@/__mocks__/process";
import LazyMotionProvider from "@/lib/framer/LazyMotionProvider";

// Spy on the Sanity client so stories can point `urlFor` at local images
// instead of a Sanity project. Unmocked functions keep their real behaviour.
sb.mock(import("../src/lib/sanity/client.ts"), { spy: true });

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  // One generated Docs page per component: stories, props table, JSDoc.
  tags: ["autodocs"],
  decorators: [
    // Same provider as src/app/layout.tsx; motion's `m.*` components need it.
    (Story) => (
      <LazyMotionProvider>
        <Story />
      </LazyMotionProvider>
    ),
  ],
  parameters: {
    // Report axe violations in story tests without failing them. Switch to
    // "error" once fade-in animations stop producing timing-dependent
    // color-contrast results.
    a11y: { test: "todo" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        page: { name: "background", value: "var(--background)" },
      },
    },
  },
  initialGlobals: { backgrounds: { value: "page" } },
});
