import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ImageModal from "@/components/UI/ImageModal.component";

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  src: "/large-project.jpg",
  alt: "Skjermbilde av prosjektet Test Project",
  title: "Test Project",
  naturalWidth: 1200,
  naturalHeight: 800,
};

describe("ImageModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.style.overflow = "";
  });

  it("does not render when isOpen is false", () => {
    // Arrange
    const props = { ...defaultProps, isOpen: false };

    // Act
    render(<ImageModal {...props} />);

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders modal with title, image, close button, and natural size constraints when open", async () => {
    // Arrange
    const props = { ...defaultProps };

    // Act
    render(<ImageModal {...props} />);

    // Assert
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Test Project")).toBeInTheDocument();

    const img = screen.getByAltText(defaultProps.alt);
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("width", "1200");
    expect(img).toHaveAttribute("height", "800");
    expect(
      screen.getByRole("status", { name: "Laster bilde…" }),
    ).toBeInTheDocument();

    fireEvent.load(img);
    await waitFor(() => {
      expect(
        screen.queryByRole("status", { name: "Laster bilde…" }),
      ).not.toBeInTheDocument();
    });

    const closeButton = screen.getByRole("button", {
      name: "Lukk bildevisning",
    });
    expect(document.activeElement).toBe(closeButton);
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("calls onClose when clicking the close button", async () => {
    // Arrange
    const user = userEvent.setup();
    const onClose = vi.fn();

    // Act
    render(<ImageModal {...defaultProps} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Lukk bildevisning" }));

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking the backdrop, but not when clicking inside the modal panel", async () => {
    // Arrange
    const user = userEvent.setup();
    const onClose = vi.fn();

    // Act
    render(<ImageModal {...defaultProps} onClose={onClose} />);
    await user.click(screen.getByText("Test Project"));
    const callsAfterInnerClick = onClose.mock.calls.length;
    await user.click(screen.getByTestId("image-modal-backdrop"));

    // Assert
    expect(callsAfterInnerClick).toBe(0);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose on Escape key and traps Tab focus on the close button", () => {
    // Arrange
    const onClose = vi.fn();
    render(<ImageModal {...defaultProps} onClose={onClose} />);
    const closeButton = screen.getByRole("button", {
      name: "Lukk bildevisning",
    });

    // Act
    fireEvent.keyDown(document, { key: "Tab" });
    const focusedAfterTab = document.activeElement;
    fireEvent.keyDown(document, { key: "Escape" });

    // Assert
    expect(focusedAfterTab).toBe(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("restores body overflow and returns focus to the triggering element on close", () => {
    // Arrange
    const trigger = document.createElement("button");
    trigger.textContent = "Open";
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(<ImageModal {...defaultProps} isOpen={true} />);

    // Act
    rerender(<ImageModal {...defaultProps} isOpen={false} />);

    // Assert
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);

    document.body.removeChild(trigger);
  });
});
