/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";
import Hero from "@/components/Index/Hero.component";
import type { Herocontent } from "@/types/sanity.types";
import heromock from "./fixtures/hero.json";

describe("Hero", () => {
  it("Hero loads and displays content from mock", () => {
    // Arrange
    const mockContent = heromock.content as ({ _key: string } & Herocontent)[];

    // Act
    render(<Hero content={mockContent} />);
    const hero = screen.getByText(/hei!/i);

    // Assert
    expect(hero).toBeInTheDocument();
  });

  it("shows the heading immediately, without a fade-in wrapper", () => {
    // Arrange
    const mockContent = heromock.content as ({ _key: string } & Herocontent)[];

    // Act
    render(<Hero content={mockContent} />);
    const heading = screen.getByRole("heading", { level: 1 });

    // Assert
    // toBeVisible also fails when an ancestor has opacity 0, as FadeIn does at first
    expect(heading).toBeVisible();
  });

  it("renders default text when content array is empty", () => {
    // Arrange
    const emptyContent: ({ _key: string } & Herocontent)[] = [];
    const expectedText = "Hei!";

    // Act
    render(<Hero content={emptyContent} />);
    const hero = screen.getByText(expectedText);

    // Assert
    expect(hero).toBeInTheDocument();
  });
});
