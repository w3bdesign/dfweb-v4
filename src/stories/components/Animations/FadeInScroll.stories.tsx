import type { StoryFn } from "@storybook/nextjs-vite";
import FadeInScroll, {
  FadeInScrollProps,
} from "@/components/Animations/FadeInScroll.component";

const FadeInScrollStories = {
  title: "Animations/FadeInScroll",
};

export default FadeInScrollStories;

export const Default: StoryFn<FadeInScrollProps> = () => (
  <div className="h-[200vh] pt-[100vh]">
    <FadeInScroll>
      <div className="p-4 bg-green-500 rounded">Fade In on Scroll</div>
    </FadeInScroll>
  </div>
);

export const CustomViewAmount: StoryFn<FadeInScrollProps> = () => (
  <div className="h-[200vh] pt-[100vh]">
    <FadeInScroll viewAmount={0.8}>
      <div className="p-4 bg-green-500 rounded">Fade In with 80% visible</div>
    </FadeInScroll>
  </div>
);
