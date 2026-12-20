import type { StoryFn } from "@storybook/nextjs-vite";
import FadeIn, { FadeInProps } from "@/components/Animations/FadeIn.component";

const FadeInStories = {
  title: "Animations/FadeIn",
};

export default FadeInStories;

export const Default: StoryFn<FadeInProps> = () => (
  <FadeIn>
    <div className="p-4 bg-blue-500 rounded">Fade In</div>
  </FadeIn>
);

export const WithDelay: StoryFn<FadeInProps> = () => (
  <FadeIn delay={1}>
    <div className="p-4 bg-blue-500 rounded">Fade In with Delay</div>
  </FadeIn>
);

export const LongDuration: StoryFn<FadeInProps> = () => (
  <FadeIn duration={1.5}>
    <div className="p-4 bg-blue-500 rounded">Long Duration Fade In</div>
  </FadeIn>
);
