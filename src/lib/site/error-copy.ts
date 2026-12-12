/**
 * The error page's copy, on its own.
 *
 * `app/error.tsx` is a client component bundled into every route, so it must
 * not import `site.ts` (the whole copy file, and the guide's data with it).
 * It reads this small module instead; `site.ts` re-exports it as
 * `site.errorPage`, so the copy still has one home.
 */
export const errorCopy = {
  label: "Something broke",
  statement: "That did not work,",
  aside: "and the fault is ours.",
  lead: "Trying again is worth a go: plenty of these pass on their own. If it keeps happening, the reference below helps us find it.",
  retry: "Try again",
  home: "Go home",
  reference: "Reference",
  /** The wordmark link; "home" is this host's home, which is what "/" is. */
  homeLabel: "Home",
};
