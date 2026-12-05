/**
 * The home page's area glyphs (.agents/skills/app-feel, illustration
 * refs 01 and 06): few marks, flat colour, one black ink line, one idea each.
 * Every drawing shows what the thing actually does, never decoration for its
 * own sake. All are aria-hidden: the text beside them carries the meaning.
 */

const INK = "var(--ink)";
const PAPER = "var(--paper-white)";
const LINE = 1.75;

/* ---- The areas, drawn in ink on a soft tile ---------------------------- */

const LIGHT = INK;

/** Applied AI: points in an embedding space, a query and its nearest neighbours. */
function AiGlyph() {
  const near: [number, number][] = [
    [52, 30],
    [68, 22],
    [64, 44],
  ];
  const far: [number, number][] = [
    [18, 56],
    [26, 66],
    [100, 18],
    [108, 30],
    [96, 62],
  ];
  return (
    <>
      <circle cx="60" cy="34" r="22" fill="none" stroke={LIGHT} strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
      {far.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" fill="var(--lavender)" stroke={INK} strokeWidth="1.25" />
      ))}
      {near.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill="var(--mist)" stroke={INK} strokeWidth="1.25" />
      ))}
      <circle cx="60" cy="34" r="5.5" fill="var(--coral-mark)" stroke={INK} strokeWidth="1.25" />
    </>
  );
}

/** Distributed systems: three nodes, and a message on its way between two. */
function DistGlyph() {
  return (
    <>
      <path d="M24 60 L60 16 L96 60 Z" fill="none" stroke={LIGHT} strokeWidth="1.25" opacity="0.6" />
      <circle cx="24" cy="60" r="10" fill="var(--sage)" stroke={INK} strokeWidth="1.25" />
      <circle cx="60" cy="16" r="10" fill="var(--sticky)" stroke={INK} strokeWidth="1.25" />
      <circle cx="96" cy="60" r="10" fill="var(--sage)" stroke={INK} strokeWidth="1.25" />
      <circle cx="78" cy="38" r="4" fill="var(--coral-mark)" stroke={INK} strokeWidth="1.25" />
    </>
  );
}

/** Developer tools: a terminal with a prompt and a waiting cursor. */
function ToolsGlyph() {
  return (
    <>
      <rect x="12" y="8" width="96" height="64" rx="10" fill="none" stroke={LIGHT} strokeWidth="1.25" opacity="0.6" />
      <path d="M26 30 l8 6 l-8 6" fill="none" stroke={LIGHT} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="40" y="40" width="24" height="3" rx="1.5" fill={LIGHT} opacity="0.6" />
      <rect x="68" y="30" width="8" height="13" rx="1.5" fill="var(--coral-mark)" />
      <rect x="26" y="54" width="44" height="3" rx="1.5" fill={LIGHT} opacity="0.3" />
    </>
  );
}

const AREA_GLYPH: Record<string, () => React.JSX.Element> = {
  "applied-ai": AiGlyph,
  "distributed-systems": DistGlyph,
  "developer-tools": ToolsGlyph,
};

export function AreaGlyph({ slug, className = "" }: { slug: string; className?: string }) {
  const Glyph = AREA_GLYPH[slug] ?? DistGlyph;
  return (
    <svg aria-hidden viewBox="0 0 120 80" className={className}>
      <Glyph />
    </svg>
  );
}
