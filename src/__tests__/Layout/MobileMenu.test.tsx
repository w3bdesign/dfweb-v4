/**
 * @vitest-environment jsdom
 */

import type { MockedFunction } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname } from "next/navigation";

import MobileMenu from "@/components/Layout/MobileMenu.component";

const linksmock = [
  {
    _key: "home",
    title: "Hjem",
    name: "Hjem",
    href: "/",
    hash: "",
    externalLink: false,
  },
  {
    _key: "projects",
    title: "Prosjekter",
    name: "Prosjekter",
    href: "/prosjekter",
    hash: "",
    externalLink: false,
  },
  {
    _key: "cv",
    title: "CV",
    name: "CV",
    href: "/cv",
    hash: "",
    externalLink: false,
  },
  {
    _key: "github",
    title: "Github",
    name: "Github",
    href: "https://github.com/w3bdesign",
    hash: "",
    externalLink: true,
  },
  {
    _key: "contact",
    title: "Kontakt",
    name: "Kontakt",
    href: "/kontakt",
    hash: "",
    externalLink: false,
  },
];

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const mockUsePathname = usePathname as MockedFunction<typeof usePathname>;

describe("MobileMenu - elementer eksisterer", () => {
  const testidMenu = "mobile-menu";

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders mobile menu when hamburger is clicked", () => {
    // Arrange
    mockUsePathname.mockReturnValue("/");
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");

    // Act
    fireEvent.click(hamburger);
    const mobilemenu = screen.getByTestId(testidMenu);

    // Assert
    expect(mobilemenu).toBeInTheDocument();
  });

  it("toggles hamburger menu expansion state", () => {
    // Arrange
    mockUsePathname.mockReturnValue("/");
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");

    // Assert - Initial state
    expect(hamburger).toHaveAttribute("aria-expanded", "false");
    expect(hamburger).toHaveAttribute("aria-label", "Åpne meny");

    // Act - Open menu
    fireEvent.click(hamburger);

    // Assert - Open state
    expect(hamburger).toHaveAttribute("aria-expanded", "true");
    expect(hamburger).toHaveAttribute("aria-label", "Lukk meny");

    // Act - Close menu
    fireEvent.click(hamburger);

    // Assert - Closed state
    expect(hamburger).toHaveAttribute("aria-expanded", "false");
    expect(hamburger).toHaveAttribute("aria-label", "Åpne meny");
  });

  it("displays correct number of navigation links", () => {
    // Arrange
    mockUsePathname.mockReturnValue("/");
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");

    // Act
    fireEvent.click(hamburger);
    const menuItems = screen.getAllByRole("link");

    // Assert
    expect(menuItems).toHaveLength(linksmock.length);
  });

  it("renders internal links with correct active state", () => {
    // Arrange
    const currentPath = "/prosjekter";
    mockUsePathname.mockReturnValue(currentPath);
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");

    // Act
    fireEvent.click(hamburger);

    // Assert - Test active link styling
    const activeLink = screen.getByTestId("mobil-Prosjekter");
    expect(activeLink).toHaveClass("text-[var(--matrix-light)]");

    // Assert - Test non-active link styling
    const inactiveLink = screen.getByTestId("mobil-Hjem");
    expect(inactiveLink).not.toHaveClass("text-[var(--matrix-light)]");
  });

  it("renders internal links with glitch effect", () => {
    // Arrange
    mockUsePathname.mockReturnValue("/");
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");

    // Act
    fireEvent.click(hamburger);

    // Assert - Test that glitch effect is present for internal links
    const internalLink = screen.getByTestId("mobil-Hjem");
    expect(internalLink).toBeInTheDocument();
    expect(internalLink).toHaveTextContent("Hjem");
  });

  it("opens external links in new tab with correct attributes", () => {
    // Arrange
    mockUsePathname.mockReturnValue("/");
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");

    // Act
    fireEvent.click(hamburger);
    const externalLink = screen.getByRole("link", { name: /github/i });

    // Assert
    expect(externalLink).toHaveAttribute("target", "_blank");
    expect(externalLink).toHaveAttribute("rel", "noreferrer");
  });

  it("navigates and closes menu when clicking a link", async () => {
    // Arrange
    mockUsePathname.mockReturnValue("/");
    render(<MobileMenu links={linksmock} />);
    const user = userEvent.setup();
    const hamburger = screen.getByTestId("hamburger");

    // Act - Open menu
    await user.click(hamburger);

    // Assert - Menu is open
    expect(screen.getByTestId(testidMenu)).toBeInTheDocument();

    // Act - Click a link
    const link = screen.getByTestId("mobil-Prosjekter");
    await user.click(link);

    // Wait for animation to complete
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // Assert - Menu should close
    expect(screen.queryByTestId(testidMenu)).not.toBeInTheDocument();
  });
});

describe("MobileMenu - keyboard and page behind the menu", () => {
  let pageBody: HTMLDivElement;

  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
    pageBody = document.createElement("div");
    pageBody.id = "page-body";
    document.body.appendChild(pageBody);
  });

  afterEach(() => {
    pageBody.remove();
  });

  it("closes on Escape and returns focus to the hamburger", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");
    await user.click(hamburger);
    screen.getByTestId("mobil-CV").focus();

    // Act
    await user.keyboard("{Escape}");

    // Assert
    expect(hamburger).toHaveAttribute("aria-expanded", "false");
    expect(hamburger).toHaveFocus();
    expect(pageBody).not.toHaveAttribute("inert");
  });

  it("stays open when another key is pressed", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");
    await user.click(hamburger);

    // Act
    await user.keyboard("a");

    // Assert
    expect(hamburger).toHaveAttribute("aria-expanded", "true");
  });

  it("references the menu with aria-controls only while it is open", () => {
    // Arrange
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");
    const controlsWhenClosed = hamburger.getAttribute("aria-controls");

    // Act
    fireEvent.click(hamburger);

    // Assert
    expect(controlsWhenClosed).toBeNull();
    expect(hamburger).toHaveAttribute(
      "aria-controls",
      screen.getByTestId("mobile-menu").id,
    );
  });

  it("makes the page inert while open and clears it as soon as a link is clicked", () => {
    // Arrange
    render(<MobileMenu links={linksmock} />);
    fireEvent.click(screen.getByTestId("hamburger"));
    const wasInert = pageBody.hasAttribute("inert");

    // Act
    fireEvent.click(screen.getByTestId("mobil-Prosjekter"));

    // Assert
    expect(wasInert).toBe(true);
    expect(pageBody).not.toHaveAttribute("inert");
  });

  it("clears inert when unmounted while open", () => {
    // Arrange
    const { unmount } = render(<MobileMenu links={linksmock} />);
    fireEvent.click(screen.getByTestId("hamburger"));
    const wasInert = pageBody.hasAttribute("inert");

    // Act
    unmount();

    // Assert
    expect(wasInert).toBe(true);
    expect(pageBody).not.toHaveAttribute("inert");
  });

  it("closes only when the viewport reaches the md breakpoint", () => {
    // Arrange
    const mediaQuery = Object.assign(new EventTarget(), { matches: false });
    const matchMedia = vi
      .spyOn(globalThis, "matchMedia")
      .mockReturnValue(mediaQuery as unknown as MediaQueryList);
    const changeTo = (matches: boolean) =>
      act(() => {
        mediaQuery.dispatchEvent(
          Object.assign(new Event("change"), { matches }),
        );
      });
    render(<MobileMenu links={linksmock} />);
    const hamburger = screen.getByTestId("hamburger");
    fireEvent.click(hamburger);

    // Act
    changeTo(false);
    const expandedBelowMd = hamburger.getAttribute("aria-expanded");
    changeTo(true);

    // Assert
    expect(matchMedia).toHaveBeenCalledWith("(min-width: 768px)");
    expect(expandedBelowMd).toBe("true");
    expect(hamburger).toHaveAttribute("aria-expanded", "false");
    expect(pageBody).not.toHaveAttribute("inert");
  });
});
