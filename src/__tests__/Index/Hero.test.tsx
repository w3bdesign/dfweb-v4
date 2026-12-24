/**
 * @vitest-environment jsdom
 */

import { act, render, screen } from "@testing-library/react";
import Hero from "@/components/Index/Hero.component";
import type { Herocontent } from "@/types/sanity.types";
import heromock from "./fixtures/hero.json";

vi.mock("@/components/Animations/Matrix.component", () => ({
  default: () => <div data-testid="matrix-canvas" />,
}));

const ANIMATION_QUERY =
  "(min-width: 48rem) and (prefers-reduced-motion: no-preference)";

function mockAnimationQuery(matches: boolean) {
  vi.spyOn(globalThis, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: query === ANIMATION_QUERY && matches,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

describe("Hero", () => {
  it("loads the animation on desktop when motion is allowed", async () => {
    // Arrange
    mockAnimationQuery(true);

    // Act
    render(<Hero content={[]} />);

    // Assert
    expect(await screen.findByTestId("matrix-canvas")).toBeInTheDocument();
  });

  it("does not mount the animation on mobile or with reduced motion", async () => {
    // Arrange
    mockAnimationQuery(false);

    // Act
    render(<Hero content={[]} />);
    // Let any lazy import settle, so a wrongly mounted animation would show up
    await act(async () => {
      await import("@/components/Animations/Matrix.component");
    });

    // Assert
    expect(screen.queryByTestId("matrix-canvas")).not.toBeInTheDocument();
    expect(screen.getByTestId("mobile-background")).toHaveClass(
      "md:motion-safe:hidden",
    );
  });

  it("Hero loads and displays content from mock", () => {
    // Arrange
    const mockContent = heromock.content as ({ _key: string } & Herocontent)[];

    // Act
    render(<Hero content={mockContent} />);
    const hero = screen.getByText(/hei!/i);

    // Assert
    expect(hero).toBeInTheDocument();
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
