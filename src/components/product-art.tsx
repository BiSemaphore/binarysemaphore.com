/**
 * Each product drawn as what it does (.agents/skills/app-feel, illustration
 * refs 01 and 06): few marks, flat colour, one black ink line, one idea. Used
 * by the home page's work shelf and the products page. All are aria-hidden:
 * the text beside them carries the meaning.
 */

/** One soft panel colour per product, behind its drawing, wherever it is
 *  shown (the home shelf, the products list, a product page). */
export const PRODUCT_TONE: Record<string, string> = { resume: "bg-lavender", inode: "bg-sage", notchify: "bg-sticky", ascent: "bg-mist", "booking-go": "bg-pear", learn: "bg-marigold" };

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

/** An open study notebook: ruled pages, one line marked as the thing to
 *  remember, and a tick for a section done. */
function LearnArt() {
  const left = [70, 92, 114, 136, 158];
  return (
    <>
      <path d="M40 46 q60 -14 120 6 v150 q-60 -20 -120 -6 z" fill={PAPER} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
      <path d="M280 46 q-60 -14 -120 6 v150 q60 -20 120 -6 z" fill={PAPER} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
      {left.map((y, i) => (
        <rect key={i} x="58" y={y} width={i === 4 ? 54 : 86} height="5" rx="2.5" fill={INK} opacity="0.22" />
      ))}
      <rect x="178" y="88" width="90" height="16" rx="3" fill="var(--sticky)" />
      <rect x="182" y="94" width="76" height="5" rx="2.5" fill={INK} opacity="0.6" />
      <rect x="182" y="70" width="70" height="5" rx="2.5" fill={INK} opacity="0.22" />
      <rect x="182" y="118" width="80" height="5" rx="2.5" fill={INK} opacity="0.22" />
      <rect x="182" y="140" width="56" height="5" rx="2.5" fill={INK} opacity="0.22" />
      <circle cx="252" cy="170" r="13" fill="var(--sage)" stroke={INK} strokeWidth={LINE} />
      <path d="M245 170 l5 5 l9 -10" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" strokeLinejoin="round" />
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

/** A cohort moving through a course together, one learner a step ahead:
 *  the squares are modules, the line the path, the dots the people on it. */
function AscentArt() {
  const stops: [number, number][] = [
    [52, 170],
    [116, 104],
    [232, 150],
    [276, 70],
  ];
  // The group on the path between the second and third module, evenly
  // spaced, and one learner further on, nearly at the third.
  const [x1, y1] = stops[1];
  const [x2, y2] = stops[2];
  const on = (t: number): [number, number] => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  const group = [0.27, 0.42, 0.57].map(on);
  const ahead = on(0.75);
  return (
    <>
      <path d={`M${stops.map(([x, y]) => `${x} ${y}`).join(" L")}`} fill="none" stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
      {stops.map(([x, y], i) => (
        <rect key={i} x={x - 16} y={y - 16} width="32" height="32" rx="9" fill={i < 2 ? INK : PAPER} stroke={INK} strokeWidth={LINE} />
      ))}
      {group.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6.5" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      ))}
      <circle cx={ahead[0]} cy={ahead[1]} r="8" fill="var(--coral-mark)" stroke={INK} strokeWidth={LINE} />
    </>
  );
}

/** A day of slots: most already taken, one being booked as you look. */
function BookingArt() {
  const cols = [70, 132, 194];
  const rows = [52, 92, 132, 172];
  const taken = new Set(["70-52", "132-52", "194-92", "70-132", "132-172", "194-172"]);
  return (
    <>
      {rows.map((y) =>
        cols.map((x) => {
          const k = `${x}-${y}`;
          const now = k === "132-92";
          return (
            <rect
              key={k}
              x={x}
              y={y}
              width="56"
              height="28"
              rx="8"
              fill={now ? "var(--coral-mark)" : taken.has(k) ? INK : PAPER}
              stroke={INK}
              strokeWidth={now ? LINE : 1.25}
              opacity={taken.has(k) ? 0.85 : 1}
            />
          );
        }),
      )}
      <path d="M150 106 l6 6 l12 -13" fill="none" stroke={INK} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

const PRODUCT_ART: Record<string, () => React.JSX.Element> = {
  resume: ResumeArt,
  inode: InodeArt,
  notchify: NotchifyArt,
  learn: LearnArt,
  ascent: AscentArt,
  "booking.go": BookingArt,
  "booking-go": BookingArt,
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
