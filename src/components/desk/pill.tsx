import { TONE_BG, type Tone } from "@/components/desk/tones";

/** A tilted pill tag (refs 97, 98): filled in a paper tone, or outlined in ink. */
export function Pill({
  children,
  tone = "sage",
  outline = false,
  className = "",
  style,
  ...rest
}: {
  children: React.ReactNode;
  tone?: Tone | "marker";
  outline?: boolean;
  className?: string;
  style?: React.CSSProperties;
} & React.HTMLAttributes<HTMLSpanElement>) {
  const fill = outline ? "border-2 border-foreground bg-transparent text-foreground" : `${tone === "marker" ? "bg-marker" : TONE_BG[tone]} text-ink desk-object`;
  return (
    <span
      style={style}
      {...rest}
      className={`inline-block whitespace-nowrap rounded-full px-4 py-2 font-sans text-[0.9375rem] font-bold leading-none tracking-normal ${fill} ${className}`}
    >
      {children}
    </span>
  );
}
