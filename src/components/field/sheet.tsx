/**
 * A notebook sheet: ruled edges that cross at the corners (styles/field.css),
 * filled so its text never sits straight on the leaf light. Section lines
 * inside it are <SheetRule />, drawn edge to edge in mint.
 */
export function Sheet({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: {
  as?: "div" | "section" | "article";
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={`field-sheet ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function SheetRule({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t-2 border-divide/70 ${className}`} />;
}
