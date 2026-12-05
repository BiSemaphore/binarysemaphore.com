/**
 * The home page's small illustrations (.agents/skills/app-feel, illustration
 * refs 01 and 06): few marks, flat colour, one black ink line, one idea each.
 * Every drawing shows what the thing actually does, never decoration for its
 * own sake. All are aria-hidden: the text beside them carries the meaning.
 */

const INK = "var(--ink)";
const PAPER = "var(--paper-white)";
const LINE = 1.75;

/** Two pages that break between lines, not through them, and leave as a PDF. */
function ResumeArt() {
  const lines = [
    [90, 70],
    [90, 46],
    [90, 62],
    [90, 54],
  ];
  return (
    <>
      <rect x="150" y="44" width="118" height="152" rx="6" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      {[64, 76, 88].map((y, i) => (
        <rect key={y} x="166" y={y} width={[70, 54, 62][i]} height="5" rx="2.5" fill={INK} opacity="0.3" />
      ))}
      <rect x="66" y="24" width="118" height="152" rx="6" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <rect x="82" y="42" width="58" height="9" rx="4.5" fill={INK} />
      <rect x="82" y="57" width="34" height="5" rx="2.5" fill={INK} opacity="0.35" />
      <circle cx="86" cy="80" r="4" fill="var(--coral-mark)" />
      {lines.map(([x, w], i) => (
        <rect key={i} x={x + 4} y={77 + i * 13} width={w} height="5" rx="2.5" fill={INK} opacity="0.3" />
      ))}
      <rect x="82" y="134" width="60" height="5" rx="2.5" fill={INK} opacity="0.3" />
      {/* The page break: between two lines, across both pages. */}
      <line x1="48" y1="150" x2="286" y2="150" stroke="var(--coral-mark)" strokeWidth={LINE} strokeDasharray="4 5" strokeLinecap="round" />
      <rect x="150" y="164" width="48" height="24" rx="12" fill={INK} />
      <text x="174" y="180" textAnchor="middle" fill={PAPER} className="font-mono text-[10px] font-bold">
        PDF
      </text>
    </>
  );
}

/** A question, and the three notes retrieval brings back to it. */
function InodeArt() {
  const cols = [72, 107, 142, 177, 212, 247];
  const rows = [112, 146, 180];
  const picked = new Set(["107-112", "177-146", "247-180"]);
  return (
    <>
      <rect x="60" y="26" width="200" height="34" rx="17" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <circle cx="80" cy="42" r="6" fill="none" stroke={INK} strokeWidth={LINE} />
      <line x1="84.5" y1="46.5" x2="89" y2="51" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <rect x="98" y="40" width="96" height="5" rx="2.5" fill={INK} opacity="0.7" />
      {[...picked].map((k) => {
        const [x, y] = k.split("-").map(Number);
        return <line key={k} x1="160" y1="60" x2={x} y2={y} stroke={INK} strokeWidth="1.5" />;
      })}
      {rows.map((y) =>
        cols.map((x) => {
          const on = picked.has(`${x}-${y}`);
          return (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={on ? 10 : 7}
              fill={on ? "var(--coral-mark)" : PAPER}
              stroke={INK}
              strokeWidth={on ? LINE : 1.25}
              opacity={on ? 1 : 0.55}
            />
          );
        }),
      )}
    </>
  );
}

/** The top of a Mac screen, the notch grown into a notification. */
function NotchifyArt() {
  return (
    <>
      <rect x="28" y="34" width="264" height="230" rx="16" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <rect x="44" y="44" width="18" height="5" rx="2.5" fill={INK} opacity="0.35" />
      <rect x="68" y="44" width="12" height="5" rx="2.5" fill={INK} opacity="0.25" />
      <rect x="258" y="44" width="18" height="5" rx="2.5" fill={INK} opacity="0.35" />
      <path d="M78 34 h164 v26 a26 26 0 0 1 -26 26 h-112 a26 26 0 0 1 -26 -26 z" fill={INK} />
      <circle cx="108" cy="60" r="10" fill="var(--marigold)" />
      <rect x="126" y="53" width="70" height="5" rx="2.5" fill={PAPER} />
      <rect x="126" y="63" width="44" height="5" rx="2.5" fill={PAPER} opacity="0.55" />
      <rect x="56" y="112" width="208" height="88" rx="10" fill="none" stroke={INK} strokeWidth="1.25" opacity="0.3" />
      <rect x="72" y="130" width="80" height="5" rx="2.5" fill={INK} opacity="0.2" />
      <rect x="72" y="142" width="120" height="5" rx="2.5" fill={INK} opacity="0.2" />
    </>
  );
}

/** Anything without its own drawing: a few nodes joined by one line. */
function GenericArt() {
  const pts: [number, number][] = [
    [100, 70],
    [160, 110],
    [220, 70],
    [220, 150],
  ];
  return (
    <>
      <path d={`M${pts.map(([x, y]) => `${x} ${y}`).join(" L")}`} fill="none" stroke={INK} strokeWidth={LINE} />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="14" fill={i === 3 ? "var(--coral-mark)" : PAPER} stroke={INK} strokeWidth={LINE} />
      ))}
    </>
  );
}

const PRODUCT_ART: Record<string, () => React.JSX.Element> = {
  resume: ResumeArt,
  inode: InodeArt,
  notchify: NotchifyArt,
};

/** A product's drawing, keyed by its slug or lowercased name. Always drawn whole: in a square on a phone it sits centred on its colour. */
export function ProductArt({ name, className = "" }: { name: string; className?: string }) {
  const Art = PRODUCT_ART[name.toLowerCase()] ?? GenericArt;
  return (
    <svg aria-hidden viewBox="0 0 320 220" className={className}>
      <Art />
    </svg>
  );
}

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
