/** The papers an object can be cut from (docs/design-principles.md, principle 2). */
export type Tone = "paper" | "white" | "sticky" | "mist" | "pear" | "marigold" | "lavender" | "sage";

// Literal class names, so Tailwind sees every one of them.
export const TONE_BG: Record<Tone, string> = {
  paper: "bg-paper",
  white: "bg-paper-white",
  sticky: "bg-sticky",
  mist: "bg-mist",
  pear: "bg-pear",
  marigold: "bg-marigold",
  lavender: "bg-lavender",
  sage: "bg-sage",
};

/**
 * A small, fixed tilt for the n-th object, so a set looks set down by hand
 * and renders the same on the server and the client. Index `straight` stays
 * at zero: the calm centre (principle 5).
 */
export function tiltFor(i: number, straight = -1, max = 4) {
  if (i === straight) return "0deg";
  const pattern = [-1, 0.4, -0.25, 0.6, -0.5, 0.3];
  return `${(pattern[i % pattern.length] * max).toFixed(1)}deg`;
}
