import Link from "next/link";

/**
 * Three buttons, as on GitHub: primary (one per screen, the yellow marker),
 * default (outlined), and invisible (text that still has a 44px target).
 * `buttonClass` is exported for the odd <button> or form submit; links use
 * <ButtonLink>.
 */
export type ButtonVariant = "primary" | "default" | "invisible";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-marker text-field hover:bg-marker/85",
  default: "border border-border-strong text-foreground hover:bg-inset",
  invisible: "text-foreground hover:bg-inset",
};

export function buttonClass(variant: ButtonVariant = "default", className = "") {
  return `inline-flex min-h-11 items-center justify-center gap-2 px-4 whitespace-nowrap text-sm font-semibold transition-colors ${VARIANT[variant]} ${className}`;
}

export function ButtonLink({
  href,
  variant = "default",
  external = false,
  className = "",
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={buttonClass(variant, className)}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}
