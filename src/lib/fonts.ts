import localFont from "next/font/local";

/**
 * Figtree powers the resume product's chrome (the resumex clone). Shared so the
 * (app) layout and the editor layout load one instance.
 */
export const figtree = localFont({
  src: "../fonts/figtree/figtree-latin-var.woff2",
  variable: "--font-figtree",
  weight: "300 900",
  display: "swap",
});
