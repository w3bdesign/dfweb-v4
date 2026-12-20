/**
 * @vitest-environment jsdom
 */

import { render, screen } from "@testing-library/react";

import Hamburger from "@/components/Layout/Hamburger.component";

describe("Hamburger", () => {
  it("renders white lines by default", () => {
    // Arrange
    const onClick = vi.fn();

    // Act
    render(<Hamburger onClick={onClick} animatetoX={false} />);
    const line = screen.getByTestId("hamburgerline");

    // Assert
    expect(line).toHaveClass("bg-white");
  });

  it("renders dark lines when color is dark", () => {
    // Arrange
    const onClick = vi.fn();

    // Act
    render(<Hamburger onClick={onClick} animatetoX={false} color="dark" />);
    const line = screen.getByTestId("hamburgerline");

    // Assert
    expect(line).toHaveClass("bg-slate-900");
    expect(line).not.toHaveClass("bg-white");
  });
});
