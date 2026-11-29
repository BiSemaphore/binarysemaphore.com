import { deskFonts } from "@/components/desk/fonts";
import { FieldDefs } from "@/components/field/figures";

/**
 * Opts a page into the desk look (styles/desk.css, docs/design-principles.md):
 * the paper tokens on the root, the desk voices, and the paper grain. Render it
 * once, around the whole page including the header and footer.
 */
export function DeskPage({ children }: { children: React.ReactNode }) {
  return (
    <div className={`desk relative isolate flex min-h-full flex-1 flex-col ${deskFonts}`}>
      {/* The pen filter and shapes the ink figures draw with. */}
      <FieldDefs />
      <div aria-hidden className="desk-grain" />
      <div className="relative z-[1] flex flex-1 flex-col">{children}</div>
    </div>
  );
}
