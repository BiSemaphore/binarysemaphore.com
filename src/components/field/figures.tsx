/**
 * The people of the field, drawn in two hands (inode-studio themes/field.js and
 * themes/punch.js):
 *
 * - InkFigure: tiny cream line figures for notebook sheets and margins.
 * - PunchFigure: flat colour figures with a thick black outline, for the punch
 *   hero. Their palette is fixed artwork, not theme tokens, which is why this
 *   is the one component file allowed to hold hex values.
 *
 * Both are decoration: always aria-hidden, never the only carrier of meaning.
 */

const BMARK =
  "M69.9-143.7Q77.1-155.4 90.6-162.6Q104.1-169.8 121.5-169.8Q142.2-169.8 159-159.3Q175.8-148.8 185.55-129.3Q195.3-109.8 195.3-84Q195.3-58.2 185.55-38.55Q175.8-18.9 159-8.25Q142.2 2.4 121.5 2.4Q103.8 2.4 90.6-4.65Q77.4-11.7 69.9-23.4L69.9 0L18.6 0L18.6-222L69.9-222L69.9-143.7M143.1-84Q143.1-103.2 132.45-114.15Q121.8-125.1 106.2-125.1Q90.9-125.1 80.25-114Q69.6-102.9 69.6-83.7Q69.6-64.5 80.25-53.4Q90.9-42.3 106.2-42.3Q121.5-42.3 132.3-53.55Q143.1-64.8 143.1-84";

/** Shared defs, rendered once by FieldPage. */
export function FieldDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <filter id="field-dry" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={5} result="wob" />
          <feDisplacementMap in="SourceGraphic" in2="wob" scale={3} />
        </filter>
        <g id="field-stand">
          <circle cx="0" cy="-98" r="9" />
          <path d="M -9 -86 L 9 -86 L 7 -46 L -7 -46 Z M -5 -46 L -6 0 l -6 0 M 5 -46 L 6 0 l 6 0" />
        </g>
        <g id="field-think">
          <use href="#field-stand" />
          <path d="M -9 -84 L -12 -54 M 9 -84 L 13 -68 L 4 -90" />
        </g>
        <g id="field-point">
          <use href="#field-stand" />
          <path d="M -9 -84 L -12 -54 M 9 -84 L 44 -80 M 40 -84 l 6 4 l -6 3" />
        </g>
        <g id="field-work">
          <circle cx="-2" cy="-64" r="9" />
          <path d="M -9 -52 L 8 -52 L 11 -28 L -6 -28 Z M -4 -28 L -16 -12 L -8 0 l -6 0 M 8 -28 L 18 -12 L 12 0 l 6 0 M 7 -48 L 22 -36 M 16 -30 L 46 -30 M 22 -30 L 30 -50 L 52 -50 L 46 -30" />
        </g>
        <g id="field-hold">
          <use href="#field-stand" />
          <path d="M -9 -84 L -12 -54 M 9 -84 L 22 -66 L 36 -78" />
          <rect x="34" y="-98" width="34" height="42" rx="3" transform="rotate(8 51 -77)" />
          <path d="M 42 -86 l 18 3 M 41 -77 l 14 2" strokeWidth="2" />
        </g>
      </defs>
    </svg>
  );
}

/** The "b." mark: cream letter, red dot. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 -232 300 250" className={className}>
      <path d={BMARK} fill="currentColor" />
      <circle cx="246" cy="-25" r="30" fill="var(--thread)" />
    </svg>
  );
}

export type InkPose = "stand" | "think" | "point" | "work" | "hold";

// The box each pose needs, feet at (0, 0).
const INK_BOX: Record<InkPose, string> = {
  stand: "-16 -110 32 114",
  think: "-18 -110 36 114",
  point: "-16 -110 66 114",
  work: "-20 -76 76 80",
  hold: "-16 -110 90 114",
};

/** A tiny cream line figure. Height is set by the caller through className. */
export function InkFigure({
  pose,
  className = "",
  color = "var(--cream)",
}: {
  pose: InkPose;
  className?: string;
  /** Stroke colour: cream on the field, ink on the desk. */
  color?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox={INK_BOX[pose]}
      // Width follows the height through the viewBox's own proportions, so a
      // figure never falls back to the 300px default width of an SVG.
      style={{ aspectRatio: INK_BOX[pose].split(" ").slice(2).join(" / ") }}
      className={`w-auto overflow-visible ${className}`}
      fill="none"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <use href={`#field-${pose}`} />
    </svg>
  );
}

// ---- Punch figures ---------------------------------------------------------

const C = {
  cream: "#F2ECDE",
  orange: "#C8643B",
  pants: "#0E4A4E",
  skin: "#8A6A4E",
  yel: "#F8EB44",
  grass: "#3E8A5A",
  paper: "#E9E6DA",
  screen: "#B9B6AC",
  line: "#7D7A72",
};

type Pt = [number, number];
type Pose = { hip: Pt; neck: Pt; head: Pt; la: [Pt, Pt]; ra: [Pt, Pt]; ll: [Pt, Pt]; rl: [Pt, Pt] };

const STAND: Pose = {
  hip: [0, -74], neck: [4, -128], head: [8, -150],
  la: [[-8, -100], [-12, -74]], ra: [[16, -100], [20, -74]],
  ll: [[-6, -38], [-12, 0]], rl: [[6, -38], [12, 0]],
};
const POSES = {
  stand: STAND,
  sit: {
    hip: [0, -24], neck: [-8, -80], head: [-10, -104],
    la: [[14, -58], [38, -76]], ra: [[20, -62], [44, -84]],
    ll: [[36, -42], [66, -4]], rl: [[42, -34], [74, 0]],
  },
} satisfies Record<string, Pose>;

const KINDS = {
  agent: { body: C.cream, arm: C.cream, leg: C.cream, tw: 34, aw: 13, lw: 14, head: C.cream, hand: null },
  human: { body: C.orange, arm: C.orange, leg: C.pants, tw: 30, aw: 11, lw: 13, head: C.skin, hand: C.skin },
};

const seg = (pts: Pt[]) => "M " + pts.map((p) => p.join(" ")).join(" L ");

function Limb({ pts, w, color }: { pts: Pt[]; w: number; color: string }) {
  return (
    <>
      <path d={seg(pts)} stroke="#000" strokeWidth={w + 8} fill="none" />
      <path d={seg(pts)} stroke={color} strokeWidth={w} fill="none" />
    </>
  );
}

function Head({ kind, at: [x, y] }: { kind: keyof typeof KINDS; at: Pt }) {
  if (kind === "agent") {
    const yy = y - 8;
    return (
      <>
        <rect x={x - 27} y={yy - 24} width="54" height="46" rx="11" fill={C.cream} stroke="#000" strokeWidth="5" />
        <path d={`M ${x - 15} ${yy - 2} q 5 5 10 0 M ${x + 5} ${yy - 2} q 5 5 10 0`} stroke="#000" strokeWidth="4.5" fill="none" />
        <path d={`M ${x} ${yy - 24} L ${x + 4} ${yy - 46}`} stroke="#000" strokeWidth="5" />
        <circle cx={x + 5} cy={yy - 54} r="10" fill={C.yel} stroke="#000" strokeWidth="4" />
      </>
    );
  }
  return (
    <>
      <circle cx={x} cy={y} r="16" fill={KINDS[kind].head} stroke="#000" strokeWidth="5" />
      <path
        d={`M ${x - 15} ${y - 6} Q ${x - 4} ${y - 26} ${x + 16} ${y - 8} Q ${x + 6} ${y - 14} ${x - 15} ${y - 6} Z`}
        fill="#111" stroke="#000" strokeWidth="3"
      />
    </>
  );
}

function Person({ kind, pose }: { kind: keyof typeof KINDS; pose: keyof typeof POSES }) {
  const p: Pose = POSES[pose];
  const k = KINDS[kind];
  const sh: Pt = [p.neck[0] + (p.hip[0] - p.neck[0]) * 0.12, p.neck[1] + (p.hip[1] - p.neck[1]) * 0.12];
  const hand = (h: Pt) =>
    k.hand ? <circle cx={h[0]} cy={h[1]} r="7" fill={k.hand} stroke="#000" strokeWidth="3.5" /> : null;
  const foot = (f: Pt) =>
    kind === "agent" ? null : <ellipse cx={f[0] + 4} cy={f[1] - 2} rx="11" ry="6" fill="#111" stroke="#000" strokeWidth="3" />;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Limb pts={[sh, ...p.la]} w={k.aw} color={k.arm} />
      {hand(p.la[1])}
      <Limb pts={[p.hip, ...p.ll]} w={k.lw} color={k.leg} />
      <Limb pts={[p.hip, ...p.rl]} w={k.lw} color={k.leg} />
      {foot(p.ll[1])}
      {foot(p.rl[1])}
      <Limb pts={[p.hip, p.neck]} w={k.tw} color={k.body} />
      <Head kind={kind} at={p.head} />
      <Limb pts={[sh, ...p.ra]} w={k.aw} color={k.arm} />
      {hand(p.ra[1])}
    </g>
  );
}

function Grass({ width = 120 }: { width?: number }) {
  const d = Array.from({ length: 6 }, (_, i) => {
    const x = -width / 2 + (i * width) / 5;
    return `M ${x} 4 l ${i % 2 ? 4 : -5} -16`;
  }).join(" ");
  return <path d={d} stroke={C.grass} strokeWidth="6" strokeLinecap="round" fill="none" />;
}

/**
 * The hero scene: one of us on the grass with a laptop, the agent standing
 * by with the plan. Scale contrast against the punch line is the point, so
 * keep it small.
 */
export function PunchScene({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-260 -200 520 220" className={`overflow-visible ${className}`}>
      <g transform="translate(-70 0) scale(.9)">
        <Person kind="human" pose="sit" />
        <g transform="translate(58 -84) rotate(-8)">
          <rect x="-34" y="-30" width="68" height="44" rx="4" fill={C.screen} stroke="#000" strokeWidth="5" />
        </g>
      </g>
      <g transform="translate(-40 0)">
        <Grass />
      </g>
      <g transform="translate(150 0) scale(.82)">
        <Person kind="agent" pose="stand" />
      </g>
      <g transform="translate(196 -66) rotate(8) scale(.8)">
        <rect x="-22" y="-30" width="44" height="58" rx="3" fill={C.paper} stroke="#000" strokeWidth="4" />
        <path d="M -12 -16 h 24 M -12 -6 h 20 M -12 4 h 24" stroke={C.line} strokeWidth="3" />
      </g>
    </svg>
  );
}
