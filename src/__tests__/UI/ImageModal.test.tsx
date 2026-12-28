import React, { StrictMode } from "react";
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
  });

  afterEach(() => {
    Reflect.deleteProperty(HTMLDialogElement.prototype, "closedBy");
  });

  const mockDialogBox = (dialog: HTMLElement) =>
    vi
      .spyOn(dialog, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(100, 100, 200, 200));

  const pressAndRelease = (
    dialog: HTMLElement,
    press: [number, number],
    release: [number, number],
  ) => {
    fireEvent.pointerDown(dialog, { clientX: press[0], clientY: press[1] });
    fireEvent.pointerUp(dialog, { clientX: release[0], clientY: release[1] });
  };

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
    const dialog = screen.getByRole("dialog", { name: "Test Project" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("closedby", "any");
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
    expect(closeButton).toHaveFocus();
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

  it("calls onClose when the browser closes the dialog, for example with Escape", async () => {
    // Arrange
    const onClose = vi.fn();
    render(<ImageModal {...defaultProps} onClose={onClose} />);

    // Act
    screen.getByRole<HTMLDialogElement>("dialog").close();

    // Assert
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("stays open in Strict Mode, where effects run twice", async () => {
    // Arrange
    const onClose = vi.fn();
    const closeEvent = vi.fn();
    document.addEventListener("close", closeEvent, true);

    // Act
    render(
      <StrictMode>
        <ImageModal {...defaultProps} onClose={onClose} />
      </StrictMode>,
    );
    await waitFor(() => expect(closeEvent).toHaveBeenCalled());
    document.removeEventListener("close", closeEvent, true);

    // Assert
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on a backdrop click when the browser lacks closedby", async () => {
    // Arrange
    const onClose = vi.fn();
    render(<ImageModal {...defaultProps} onClose={onClose} />);
    const dialog = screen.getByRole("dialog");
    mockDialogBox(dialog);

    // Act
    pressAndRelease(dialog, [50, 50], [50, 50]);

    // Assert
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  const ignoredPresses: {
    name: string;
    press: [number, number];
    release: [number, number];
  }[] = [
    { name: "a click inside", press: [150, 150], release: [150, 150] },
    {
      name: "a drag that ends outside",
      press: [150, 150],
      release: [350, 150],
    },
    { name: "a drag that ends inside", press: [150, 350], release: [150, 150] },
  ];

  ignoredPresses.forEach(({ name, press, release }) => {
    it(`ignores ${name}`, () => {
      // Arrange
      render(<ImageModal {...defaultProps} />);
      const dialog = screen.getByRole("dialog");
      mockDialogBox(dialog);

      // Act
      pressAndRelease(dialog, press, release);

      // Assert
      expect(dialog).toHaveAttribute("open");
    });
  });

  it("leaves backdrop clicks to the browser when closedby is supported", () => {
    // Arrange
    Object.defineProperty(HTMLDialogElement.prototype, "closedBy", {
      configurable: true,
      value: "any",
    });
    render(<ImageModal {...defaultProps} />);
    const dialog = screen.getByRole("dialog");
    mockDialogBox(dialog);

    // Act
    pressAndRelease(dialog, [50, 50], [50, 50]);

    // Assert
    expect(dialog).toHaveAttribute("open");
  });

  it("returns focus to the triggering element on close", () => {
    // Arrange
    const trigger = document.createElement("button");
    trigger.textContent = "Open";
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(<ImageModal {...defaultProps} isOpen={true} />);

    // Act
    rerender(<ImageModal {...defaultProps} isOpen={false} />);

    // Assert
    expect(trigger).toHaveFocus();

    document.body.removeChild(trigger);
  });
});
