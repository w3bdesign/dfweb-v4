/**
 * MobileBackground component that renders a static background image for mobile
 * devices, and at any width when the user prefers reduced motion
 * @returns {JSX.Element} The rendered MobileBackground component
 */
const MobileBackground = () => (
  <div
    data-testid="mobile-background"
    className="absolute inset-0 md:motion-safe:hidden bg-cover bg-center bg-no-repeat pb-4"
    style={{
      backgroundImage: "url('/images/mobilbg.webp')",
      top: "-0.5rem",
      marginBottom: "0.5rem",
    }}
  />
);

export default MobileBackground;
