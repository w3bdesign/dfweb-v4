import React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, mocked, screen, within } from "storybook/test";
import { urlFor } from "@/lib/sanity/client";
import ProsjektCard from "@/components/Prosjekter/ProsjektCard.component";
import type { Project } from "@/types/sanity.types";
import "@/app/globals.css";

export default {
  title: "Prosjekter/ProsjektCard",
  component: ProsjektCard,
  beforeEach() {
    mocked(urlFor).mockImplementation(placeholderBuilder);
  },
} as Meta;

// Stories use local placeholders (generated with placehold.co, saved in
// public/images/storybook) instead of Sanity images, so they work in any fork,
// whatever Sanity project it uses. The sizes match the real project
// screenshots. The card reads the size from the asset ref, so the enlarge
// modal behaves as it does with real images.
const PLACEHOLDER_SIZES = ["2560x1440", "1913x1265", "2212x1011"] as const;
type PlaceholderSize = (typeof PLACEHOLDER_SIZES)[number];

const placeholderSrc = (size: PlaceholderSize) =>
  `/images/storybook/project-${size}.png`;

const placeholderImage = (
  size: PlaceholderSize,
): NonNullable<Project["projectimage"]> => ({
  _type: "image",
  asset: { _ref: `image-placeholder-${size}-png`, _type: "reference" },
});

// Minimal stand-in for the Sanity image URL builder that ProsjektCard chains.
// It serves the placeholder whose size is in the image's asset ref.
const placeholderBuilder = (source: NonNullable<Project["projectimage"]>) => {
  const size =
    PLACEHOLDER_SIZES.find((s) => source.asset?._ref?.includes(`-${s}-`)) ??
    PLACEHOLDER_SIZES[0];
  const builder = {
    width: () => builder,
    fit: () => builder,
    quality: () => builder,
    auto: () => builder,
    url: () => placeholderSrc(size),
  };
  return builder as unknown as ReturnType<typeof urlFor>;
};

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
  projectimage: placeholderImage("2560x1440"),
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
        projectimage: placeholderImage("1913x1265"),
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
        projectimage: placeholderImage("2212x1011"),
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
          projectimage: placeholderImage("1913x1265"),
        })}
      />
    </div>
    <div className="max-w-lg mx-auto">
      <ProsjektCard
        {...project({
          name: "Backend API",
          description: "Node.js & MongoDB service",
          urlwww: undefined,
          projectimage: placeholderImage("2212x1011"),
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
    // Images come from the local placeholder, never a Sanity project.
    const image = within(dialog).getByRole("img", { name: /Sample Project/ });
    await expect(image.getAttribute("src")).toContain(
      placeholderSrc("2560x1440"),
    );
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
