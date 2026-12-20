import React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen } from "storybook/test";
import ProsjektCard from "@/components/Prosjekter/ProsjektCard.component";
import type { Project } from "@/types/sanity.types";
import "@/app/globals.css";

export default {
  title: "Prosjekter/ProsjektCard",
  component: ProsjektCard,
} as Meta;

// Current project screenshots in Sanity (production dataset). Update these
// refs when a screenshot is replaced, or the stories show outdated images.
const SCREENSHOTS = {
  dfweb: "image-e5c61cb4f0bbe63b9a29691fb697351f2334a615-2560x1440-png",
  nextWoo: "image-6bd004b3b0b191f68baf6a679d19ffa650e09c86-2560x1440-png",
  nuxtWoo: "image-e14a173ff9641b1ca97aec9da5c64ba9faa4d299-2560x1440-png",
  laravelVue: "image-b755c4cfa6af7679ff78ca21933bbe47f85a1ba9-2560x1440-png",
  algolia: "image-299d4992951fe04fc6defee42d7564935f87b8d5-2560x1440-png",
  earthDoom: "image-25c2f543fe1864643d57091eee453f0211501d06-2560x1440-png",
  lo: "image-1abc0b6a1787af7881b69cdd77360a33850f6c84-1913x1265-png",
} as const;

const projectImage = (ref: string): Project["projectimage"] => ({
  _type: "image",
  asset: { _ref: ref, _type: "reference" },
});

// Mock project factory with sensible defaults
const project = (props = {}): Project => ({
  _id: "mock-project",
  _type: "project",
  _createdAt: "2023-01-01T00:00:00Z",
  _updatedAt: "2023-01-01T00:00:00Z",
  _rev: "rev1",
  name: "Sample Project",
  description: "This is a sample project description",
  subdescription: "Built with React, TypeScript, and Next.js",
  projectimage: projectImage(SCREENSHOTS.dfweb),
  urlwww: [
    {
      _key: "link1",
      _type: "link",
      url: "https://example.com",
    },
  ],
  urlgithub: [
    {
      _key: "github1",
      _type: "link",
      url: "https://github.com/example/repo",
    },
  ],
  ...props,
});

// Story variants
export const Default = () => (
  <div className="max-w-lg mx-auto p-4">
    <ProsjektCard {...project()} />
  </div>
);

export const Featured = () => (
  <div className="max-w-lg mx-auto p-4">
    <ProsjektCard
      {...project({
        featured: true,
        name: "Featured Project",
        description: "Project with instant animation",
        projectimage: projectImage(SCREENSHOTS.nextWoo),
      })}
    />
  </div>
);

export const WebsiteOnly = () => (
  <div className="max-w-lg mx-auto p-4">
    <ProsjektCard
      {...project({
        urlgithub: undefined,
        name: "Website Only",
        projectimage: projectImage(SCREENSHOTS.lo),
      })}
    />
  </div>
);

export const GitHubOnly = () => (
  <div className="max-w-lg mx-auto p-4">
    <ProsjektCard
      {...project({
        urlwww: undefined,
        name: "GitHub Only",
        projectimage: projectImage(SCREENSHOTS.algolia),
      })}
    />
  </div>
);

export const NoLinks = () => (
  <div className="max-w-lg mx-auto p-4">
    <ProsjektCard
      {...project({
        urlwww: undefined,
        urlgithub: undefined,
        name: "No Links Project",
        projectimage: projectImage(SCREENSHOTS.earthDoom),
      })}
    />
  </div>
);

export const Grid = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4">
    <div className="max-w-lg mx-auto">
      <ProsjektCard {...project()} />
    </div>
    <div className="max-w-lg mx-auto">
      <ProsjektCard
        {...project({
          featured: true,
          name: "Featured Project",
          description: "Mobile app for iOS and Android",
          projectimage: projectImage(SCREENSHOTS.nuxtWoo),
        })}
      />
    </div>
    <div className="max-w-lg mx-auto">
      <ProsjektCard
        {...project({
          name: "Backend API",
          description: "Node.js & MongoDB service",
          urlwww: undefined,
          projectimage: projectImage(SCREENSHOTS.laravelVue),
        })}
      />
    </div>
  </div>
);

export const EnlargedImage: StoryObj = {
  tags: ["ai-generated"],
  render: () => (
    <div className="max-w-lg mx-auto p-4">
      <ProsjektCard {...project()} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", {
        name: "Vis større bilde av Sample Project",
      }),
    );
    // The modal is portalled to document.body, outside the story canvas.
    const dialog = await screen.findByRole("dialog", {
      name: "Sample Project",
    });
    await expect(dialog).toBeVisible();
  },
};

export const MobileNoEnlarge: StoryObj = {
  tags: ["ai-generated"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => (
    <div className="max-w-lg mx-auto p-4">
      <ProsjektCard {...project()} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByAltText("Skjermbilde av prosjektet Sample Project"),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("button", { name: /Vis større bilde/ }),
    ).not.toBeInTheDocument();
  },
};
