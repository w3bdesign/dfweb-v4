import React from "react";
import type { Meta, StoryFn } from "@storybook/nextjs-vite";
import RotatingLoader from "@/components/Animations/RotatingLoader.component";

export default {
  title: "Animations/RotatingLoader",
  component: RotatingLoader,
} as Meta;

export const Default: StoryFn = () => <RotatingLoader />;
