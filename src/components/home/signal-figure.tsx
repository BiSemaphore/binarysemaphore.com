import { site } from "@/lib/site";

// A 7x7 grid on a 48px pitch, and the route a signal takes across it, from
// the node that waits to the node that signals (illustration ref 01).
const PITCH = 48;
const START = 36;
const LINES = Array.from({ length: 7 }, (_, i) => START + i * PITCH);

const ROUTE: [number, number][] = [
  [84, 84],
  [84, 180],
  [180, 180],
  [228, 132],
  [276, 132],
  [276, 228],
  [228, 276],
  [132, 276],
];
const PATH = `M${ROUTE.map(([x, y]) => `${x} ${y}`).join(" L")}`;
// The same route measured from its first node, for the travelling dot,
// which sits at that node (transform) and moves relative to it.
const [X0, Y0] = ROUTE[0];
const DOT_PATH = `M${ROUTE.map(([x, y]) => `${x - X0} ${y - Y0}`).join(" L")}`;

// One paper per stop, so the line reads as a series of distinct steps. The
// two ends are ink and marigold: where the signal waits, and where it lands.
const FILL = [
  "var(--foreground)",
  "var(--mist)",
  "var(--sage)",
  "var(--coral-mark)",
  "var(--sticky)",
  "var(--lavender)",
  "var(--coral-mark)",
  "var(--marigold)",
];

// Two nodes beside the route, touching it, the way the reference pairs dots.
const PAIRS: { x: number; y: number; fill: string }[] = [
  { x: 132, y: 180, fill: "var(--sage)" },
  { x: 276, y: 276, fill: "var(--mist)" },
];

/**
 * The hero's figure: what a binary semaphore is, drawn plainly. Coloured
 * nodes on a faint grid joined by one line in the page's ink (--foreground,
 * so it turns light in dark mode), and a small dot that
 * travels from wait() to signal() along it. Decoration (aria-hidden): the
 * headline carries the meaning. The dot only shows where motion is welcome
 * (globals.css, .signal-dot).
 */
export function SignalFigure({ className = "" }: { className?: string }) {
  const { wait, signal } = site.hero.figure;
  return (
    <svg aria-hidden viewBox="0 0 360 360" className={className}>
      <g stroke="var(--border)" strokeWidth="1">
        {LINES.map((v) => (
          <g key={v}>
            <line x1={START} y1={v} x2={LINES[6]} y2={v} />
            <line x1={v} y1={START} x2={v} y2={LINES[6]} />
          </g>
        ))}
      </g>

      {PAIRS.map((n) => (
        <circle key={`${n.x}-${n.y}`} cx={n.x} cy={n.y} r="18" fill={n.fill} />
      ))}
      {ROUTE.map(([x, y], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="18" fill={FILL[i]} />
      ))}

      <path d={PATH} fill="none" stroke="var(--foreground)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />

      {/* SVG's own motion along the route: every current browser follows it,
          and a browser that did not would leave the dot at the start node,
          never at the corner. Rests at each end (keyTimes). Hidden when
          motion is not welcome (globals.css, .signal-dot). */}
      <circle className="signal-dot" cx="0" cy="0" r="5" fill="var(--paper-white)" stroke="var(--foreground)" strokeWidth="1.75" transform={`translate(${X0} ${Y0})`}>
        <animateMotion
          dur="5.5s"
          repeatCount="indefinite"
          path={DOT_PATH}
          keyPoints="0;0;1;1"
          keyTimes="0;0.12;0.78;1"
          calcMode="spline"
          keySplines="0 0 1 1;0.65 0 0.35 1;0 0 1 1"
        />
      </circle>

      <text x="84" y="24" textAnchor="middle" className="fill-subtle font-mono text-[11px]">
        {wait}
      </text>
      <text x="132" y="348" textAnchor="middle" className="fill-subtle font-mono text-[11px]">
        {signal}
      </text>
    </svg>
  );
}
