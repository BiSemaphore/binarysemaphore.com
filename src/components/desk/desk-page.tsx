import { deskFonts } from "@/components/desk/fonts";
import { FieldDefs } from "@/components/field/figures";

/**
 * Opts a page into the desk look (styles/desk.css, docs/design-principles.md):
 * the tokens on the root (a plain white ground) and the desk voices. No grain:
 * it tints white grey. Render it
 * once, around the whole page including the header and footer.
 *
 * overflow-x-clip: tilted papers, and cards still sliding into place, reach
 * past the viewport edge and let a phone drag the page sideways. Clip, not
 * hidden: clip makes no scroll container, so the sticky header still sticks,
 * and the fixed tab bar and the top-layer More sheet are not clipped.
 */
export function DeskPage({ children }: { children: React.ReactNode }) {
  return (
    <div className={`desk relative isolate flex overflow-x-clip min-h-full flex-1 flex-col ${deskFonts}`}>
      {/* The pen filter and shapes the ink figures draw with. */}
      <FieldDefs />
      <div className="relative z-[1] flex flex-1 flex-col">{children}</div>
    </div>
  );
}
