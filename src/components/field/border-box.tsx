/**
 * A box: the list surface for dense pages (threads, projects, a profile's
 * work). One square outline, a filled body so text never sits on the leaf
 * light, an optional header and footer row, and rows divided by a hairline.
 *
 * <Sheet> is still the surface for the one big idea on a screen; a box is for
 * the many small ones under it.
 */
type Tag = "div" | "section" | "article" | "ul" | "ol" | "li" | "header" | "footer";

type Props = {
  as?: Tag;
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>;

export function BorderBox({ as: El = "div", className = "", children, ...rest }: Props) {
  return (
    <El className={`border border-border-strong bg-card ${className}`} {...rest}>
      {children}
    </El>
  );
}

export function BorderBoxHeader({ as: El = "div", className = "", children, ...rest }: Props) {
  return (
    <El
      className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-strong bg-inset px-4 py-3 ${className}`}
      {...rest}
    >
      {children}
    </El>
  );
}

/** Rows divide themselves, so a list of them needs no wrapper styles. */
export function BorderBoxRow({ as: El = "li", className = "", children, ...rest }: Props) {
  return (
    <El className={`border-t border-border px-4 py-4 first:border-t-0 ${className}`} {...rest}>
      {children}
    </El>
  );
}

export function BorderBoxFooter({ as: El = "div", className = "", children, ...rest }: Props) {
  return (
    <El className={`border-t border-border-strong bg-inset px-4 py-3 text-sm text-muted ${className}`} {...rest}>
      {children}
    </El>
  );
}
