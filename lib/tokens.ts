/**
 * Single source of truth for brand color values.
 * Mirrored into CSS custom properties in app/globals.css.
 */
export const brand = {
  brand300: "#5FBEEE",
  brand500: "#1B9CE0",
  brand600: "#1580BC",
  // Accessible interactive shades. brand-500 fails WCAG AA behind white text.
  brand700: "#1475A8",
  brand800: "#126592",
  ink950: "#0A0D12",
  ink800: "#161B22",
  paper: "#F7F9FC",
  danger: "#D92D20",
} as const;
