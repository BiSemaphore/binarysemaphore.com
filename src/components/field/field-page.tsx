import { fieldFonts } from "@/components/field/fonts";
import { FieldDefs } from "@/components/field/figures";

/**
 * Opts a page into the field look: the green tokens (styles/field.css keys
 * them off `.field`), the field faces, the drifting leaf light, grain, and the
 * shared SVG defs the figures and the mark draw from. Render it once, around
 * the whole page including the header.
 */
export function FieldPage({ children }: { children: React.ReactNode }) {
  return (
    <div className={`field relative isolate flex min-h-full flex-1 flex-col ${fieldFonts}`}>
      <FieldDefs />
      {/* data-backdrop-light: the brightest colour the leaf paints over the
          field (measured from leaf.webp at its opacity), so the contrast audit
          checks text against the worst case. Re-measure if the image changes. */}
      <div aria-hidden className="field-leaf" data-backdrop="image" data-backdrop-light="#4d864d" />
      <div aria-hidden className="field-grain" />
      <div className="relative z-[1] flex flex-1 flex-col">{children}</div>
    </div>
  );
}
