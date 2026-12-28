/**
 * @vitest-environment jsdom
 */

import { render } from "@testing-library/react";
import MatrixDome from "@/components/Animations/MatrixDome.component";

const context = {
  setTransform: vi.fn(),
  fillRect: vi.fn(),
  fillText: vi.fn(),
};

let notifyVisibility: (isIntersecting: boolean) => void;
const observe = vi.fn();
const disconnect = vi.fn();
const pendingFrames = new Map<number, FrameRequestCallback>();

const setReducedMotion = (matches: boolean) =>
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches })),
  );

describe("MatrixDome", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pendingFrames.clear();
    let frameId = 0;

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe = observe;
        disconnect = disconnect;
        constructor(callback: IntersectionObserverCallback) {
          notifyVisibility = (isIntersecting) =>
            callback(
              [{ isIntersecting } as IntersectionObserverEntry],
              this as unknown as IntersectionObserver,
            );
        }
      },
    );
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frameId += 1;
      pendingFrames.set(frameId, cb);
      return frameId;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => {
      pendingFrames.delete(id);
    });
    setReducedMotion(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("runs a single loop while visible and stops it when off-screen", () => {
    // Arrange
    render(<MatrixDome />);
    const framesBeforeVisible = pendingFrames.size;

    // Act
    notifyVisibility(true);
    notifyVisibility(true);
    const framesWhileVisible = pendingFrames.size;
    notifyVisibility(false);
    const framesWhileHidden = pendingFrames.size;
    notifyVisibility(true);

    // Assert
    expect(framesBeforeVisible).toBe(0);
    expect(framesWhileVisible).toBe(1);
    expect(framesWhileHidden).toBe(0);
    expect(pendingFrames.size).toBe(1);
  });

  [
    { device: "phones", width: 375, expectedFrames: 5 },
    { device: "larger screens", width: 1280, expectedFrames: 10 },
  ].forEach(({ device, width, expectedFrames }) => {
    it(`draws ${expectedFrames} of 10 frames on ${device} with a 60 Hz display`, () => {
      // Arrange
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, 0, width, 416),
      );
      render(<MatrixDome />);
      notifyVisibility(true);

      // Act
      for (let frame = 1; frame <= 10; frame++) {
        const [id, callback] = [...pendingFrames][0]!;
        pendingFrames.delete(id);
        callback(1000 + frame * (1000 / 60));
      }

      // Assert
      expect(context.fillRect).toHaveBeenCalledTimes(expectedFrames);
      expect(pendingFrames.size).toBe(1);
    });
  });

  it("draws one static frame and no loop with reduced motion", () => {
    // Arrange
    setReducedMotion(true);

    // Act
    render(<MatrixDome />);

    // Assert
    expect(context.fillRect).toHaveBeenCalledTimes(1);
    expect(observe).not.toHaveBeenCalled();
    expect(pendingFrames.size).toBe(0);
  });

  it("stops the loop and disconnects the observer on unmount", () => {
    // Arrange
    const { unmount } = render(<MatrixDome />);
    notifyVisibility(true);

    // Act
    unmount();

    // Assert
    expect(pendingFrames.size).toBe(0);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
