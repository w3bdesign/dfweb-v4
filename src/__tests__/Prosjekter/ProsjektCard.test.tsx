import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockIntersectionObserver } from "jsdom-testing-mocks";

import ProsjektCard from "@/components/Prosjekter/ProsjektCard.component";
import type { Project } from "@/types/sanity.types";

mockIntersectionObserver();

interface ButtonProps {
  href: string;
  children: React.ReactNode;
}

vi.mock("@/components/UI/Button.component", () => ({
  default: function MockButton({ href, children }: ButtonProps) {
    return <a href={href}>{children}</a>;
  },
}));

vi.mock("@/lib/sanity/client", () => ({
  urlFor: vi.fn().mockReturnValue({
    width: vi.fn().mockReturnThis(),
    height: vi.fn().mockReturnThis(),
    fit: vi.fn().mockReturnThis(),
    quality: vi.fn().mockReturnThis(),
    auto: vi.fn().mockReturnThis(),
    url: vi.fn().mockReturnValue("/test-image.jpg"), // The URL the tests expect
  }),
}));

const mockProjectProps: Project = {
  _id: "1",
  _type: "project",
  _createdAt: "2024-01-23",
  _updatedAt: "2024-01-23",
  _rev: "rev1",
  id: 1,
  name: "Test Project",
  description: "This is a test project",
  subdescription: "This is a subdescription",
  // Use a valid Sanity image object structure
  projectimage: {
    _type: "image",
    asset: {
      _ref: "image-abcde12345-100x100-jpg",
      _type: "reference",
    },
  },
  urlwww: [{ url: "https://example.com", _key: "1", _type: "link" }],
  urlgithub: [{ url: "https://github.com/example", _key: "1", _type: "link" }],
};

describe("ProsjektCard", () => {
  describe("rendering project content", () => {
    it("renders basic project information", () => {
      // Arrange
      const expectedContent = {
        name: "Test Project",
        description: "This is a test project",
        subdescription: "This is a subdescription",
      };

      // Act
      render(<ProsjektCard {...mockProjectProps} />);

      // Assert
      expect(screen.getByText(expectedContent.name)).toBeInTheDocument();
      expect(screen.getByText(expectedContent.description)).toBeInTheDocument();
      expect(
        screen.getByText(expectedContent.subdescription),
      ).toBeInTheDocument();
    });

    it("renders project image with correct attributes", () => {
      // Arrange
      const expectedImage = {
        alt: "Skjermbilde av prosjektet Test Project",
      };

      // Act
      render(<ProsjektCard {...mockProjectProps} />);
      const img = screen.getByAltText(expectedImage.alt);

      // Assert
      expect(img).toBeInTheDocument();
      // Next.js Image component transforms src to use image optimization URL
      expect(img).toHaveAttribute("src");
      const src = img.getAttribute("src");
      // Check for either raw path or URL-encoded path (%2F = /)
      expect(
        src?.includes("/test-image.jpg") || src?.includes("%2Ftest-image.jpg"),
      ).toBe(true);
    });

    it("renders navigation buttons with correct hrefs", () => {
      // Arrange
      const expectedLinks = {
        visit: {
          text: "Besøk",
          href: "https://example.com",
        },
        github: {
          text: "GitHub",
          href: "https://github.com/example",
        },
      };

      // Act
      render(<ProsjektCard {...mockProjectProps} />);

      // Assert
      const visitLink = screen.getByRole("link", {
        name: expectedLinks.visit.text,
      });
      const githubLink = screen.getByRole("link", {
        name: expectedLinks.github.text,
      });

      expect(visitLink).toBeInTheDocument();
      expect(visitLink).toHaveAttribute("href", expectedLinks.visit.href);
      expect(githubLink).toBeInTheDocument();
      expect(githubLink).toHaveAttribute("href", expectedLinks.github.href);
    });
  });

  describe("conditional rendering", () => {
    it("does not render navigation buttons when urls are not provided", () => {
      // Arrange
      const propsWithoutUrls: Project = {
        ...mockProjectProps,
        urlwww: [],
        urlgithub: [],
      };
      const buttonTexts = ["Besøk", "GitHub"];

      // Act
      render(<ProsjektCard {...propsWithoutUrls} />);

      // Assert
      buttonTexts.forEach((text) => {
        expect(screen.queryByText(text)).not.toBeInTheDocument();
      });
    });

    it("does not make small project images clickable to open a modal", () => {
      // Arrange
      const smallImageProps: Project = {
        ...mockProjectProps,
        projectimage: {
          _type: "image",
          asset: {
            _ref: "image-abcde12345-400x300-jpg",
            _type: "reference",
          },
        },
      };

      // Act
      render(<ProsjektCard {...smallImageProps} />);

      // Assert
      expect(
        screen.queryByRole("button", {
          name: "Vis større bilde av Test Project",
        }),
      ).not.toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("opens and closes the image modal when clicking a high-resolution project image", async () => {
      // Arrange
      const user = userEvent.setup();
      const largeImageProps: Project = {
        ...mockProjectProps,
        projectimage: {
          _type: "image",
          asset: {
            _ref: "image-abcde12345-1200x800-png",
            _type: "reference",
          },
        },
      };

      // Act
      render(<ProsjektCard {...largeImageProps} />);
      const openButton = screen.getByRole("button", {
        name: "Vis større bilde av Test Project",
      });
      await user.click(openButton);
      const wasDialogPresent = screen.queryByRole("dialog") !== null;
      await user.click(
        screen.getByRole("button", { name: "Lukk bildevisning" }),
      );

      // Assert
      expect(wasDialogPresent).toBe(true);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders without crashing when projectimage is omitted", () => {
      // Arrange
      const propsWithoutImage: Project = {
        ...mockProjectProps,
        projectimage: undefined,
      };

      // Act
      render(<ProsjektCard {...propsWithoutImage} />);

      // Assert
      expect(screen.getByText("Test Project")).toBeInTheDocument();
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });
  });
});
