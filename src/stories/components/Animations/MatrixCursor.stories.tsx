import React, { useRef } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor } from "storybook/test";
import MatrixCursor from "@/components/Animations/MatrixCursor.component";

import "@/app/cursor.css";

export default {
  title: "Animations/MatrixCursor",
  component: MatrixCursor,
} as Meta;

const DemoContainer = ({ children }: { children: React.ReactNode }) => {
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={heroRef}
      data-testid="matrix-demo"
      className="min-h-[400px] bg-gray-900 p-8 rounded-lg relative overflow-hidden"
    >
      {children}
      <MatrixCursor heroRef={heroRef} />
    </div>
  );
};

export const Default = () => (
  <DemoContainer>
    <div className="text-gray-300 space-y-4">
      <h2 className="text-2xl font-bold text-white mb-4">Matrix Cursor Demo</h2>
      <p>
        Move your mouse around this container to see the matrix cursor effect.
      </p>
      <p>The cursor will change and leave a trail of matrix characters.</p>
      <div className="grid grid-cols-2 gap-4 mt-8">
        <div className="bg-gray-800 p-4 rounded-sm">
          <h3 className="text-lg font-semibold mb-2">Hover Area 1</h3>
          <p className="text-sm">
            Move your cursor here to see the effect in action
          </p>
        </div>
        <div className="bg-gray-800 p-4 rounded-sm">
          <h3 className="text-lg font-semibold mb-2">Hover Area 2</h3>
          <p className="text-sm">
            Try moving between different areas to see the trail
          </p>
        </div>
      </div>
    </div>
  </DemoContainer>
);

export const WithInteractiveElements = () => (
  <DemoContainer>
    <div className="text-gray-300 space-y-6">
      <h2 className="text-2xl font-bold text-white mb-4">
        Interactive Elements Demo
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          className="bg-blue-600 text-white px-6 py-3 rounded-sm hover:bg-blue-700 transition-colors"
        >
          Hover Me
        </button>
        <button
          type="button"
          className="bg-green-700 text-white px-6 py-3 rounded-sm hover:bg-green-800 transition-colors text-center"
        >
          Button Example
        </button>
      </div>
      <div className="bg-gray-800 p-6 rounded-sm">
        <p>
          The matrix cursor effect works seamlessly with interactive elements.
          Try hovering over the buttons above.
        </p>
      </div>
    </div>
  </DemoContainer>
);

// No fade-in here, so axe results are stable: fail the story test on any violation.
WithInteractiveElements.parameters = { a11y: { test: "error" } };

export const LargeArea = () => (
  <DemoContainer>
    <div className="text-gray-300 min-h-[600px] flex items-center justify-center">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-white">Large Area Demo</h2>
        <p>
          This demo shows how the matrix cursor effect works in a larger area.
          <br />
          Move your cursor around to create longer trails.
        </p>
      </div>
    </div>
  </DemoContainer>
);

export const WithContent = () => (
  <DemoContainer>
    <div className="text-gray-300 space-y-6">
      <h2 className="text-2xl font-bold text-white mb-4">
        Content Interaction
      </h2>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((cardNumber) => (
          <div
            key={`card-${cardNumber}`}
            className="bg-gray-800 p-4 rounded-sm hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-semibold mb-2">Card {cardNumber}</h3>
            <p className="text-sm">
              Hover over this card to see how the matrix cursor interacts with
              content.
            </p>
          </div>
        ))}
      </div>
      <div className="bg-gray-800 p-6 rounded-sm mt-8">
        <p className="text-lg">
          The matrix cursor effect adds a unique interactive element to your
          content. Try moving between different cards to see how the trail
          follows your movement.
        </p>
      </div>
    </div>
  </DemoContainer>
);

// Regression test: Storybook's Docs page (and page transitions in the app) wrap
// the hero in a transformed element, which used to offset the cursor from the
// pointer. The cursor must be drawn exactly under the pointer.
export const InsideTransformedContainer: StoryObj = {
  tags: ["ai-generated"],
  render: () => (
    <div style={{ transform: "translateZ(0)", margin: "48px" }}>
      <DemoContainer>
        <p className="text-gray-300">Cursor inside a transformed wrapper</p>
      </DemoContainer>
    </div>
  ),
  play: async ({ canvas }) => {
    const hero = canvas.getByTestId("matrix-demo");
    const rect = hero.getBoundingClientRect();
    const pointer = { clientX: rect.left + 100, clientY: rect.top + 80 };

    hero.dispatchEvent(new MouseEvent("mouseenter"));
    hero.dispatchEvent(new MouseEvent("mousemove", pointer));

    await waitFor(() =>
      expect(canvas.getByTestId("matrix-cursor")).toHaveClass("matrix-cursor"),
    );
    const layer = canvas.getByTestId("matrix-cursor");
    const layerRect = layer.getBoundingClientRect();
    const dot = getComputedStyle(layer, "::before");
    const drawnX = layerRect.left + Number.parseFloat(dot.left);
    const drawnY = layerRect.top + Number.parseFloat(dot.top);

    await expect(Math.abs(drawnX - pointer.clientX)).toBeLessThan(1);
    await expect(Math.abs(drawnY - pointer.clientY)).toBeLessThan(1);
  },
};
