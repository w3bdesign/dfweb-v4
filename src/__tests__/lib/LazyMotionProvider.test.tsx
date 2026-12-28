/**
 * @vitest-environment jsdom
 */

import { useContext } from "react";
import { render, screen } from "@testing-library/react";
import { MotionConfigContext } from "motion/react";
import LazyMotionProvider from "@/lib/framer/LazyMotionProvider";

const ReducedMotionProbe = () => (
  <p>{useContext(MotionConfigContext).reducedMotion}</p>
);

describe("LazyMotionProvider", () => {
  it("makes Motion follow the user's reduced-motion setting", () => {
    // Arrange
    const expectedSetting = "user";

    // Act
    render(
      <LazyMotionProvider>
        <ReducedMotionProbe />
      </LazyMotionProvider>,
    );

    // Assert
    expect(screen.getByText(expectedSetting)).toBeInTheDocument();
  });
});
