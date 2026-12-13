import { site } from "@/lib/site";
import { B, B_DOT } from "@/components/brand-shapes";

/*
 * What a binary semaphore does, drawn the way the December hero references
 * draw (Shahid, 2026-12-13): a crayon line laid over flat colour (the faces
 * grid, the dos scribble), a tangle that straightens into one calm line (the
 * Catalina Gomez mark), and the drawing breaking out of a rounded colour
 * panel (the chair hero). The tangle is concurrent work; the straight run is
 * the same work once it takes turns; it ends at signal().
 *
 * The panel is a real `bg-sage` box, raised (globals.css, .soft-raised),
 * and the drawing sits inside it, so on the dark desk it keeps the light
 * tokens (desk.css, paper on the dark desk) and the line stays ink on paper.
 */

// One continuous stroke in a 400 x 360 box: loops over the shapes at the
// top, then it settles into one straight run along the bottom, the way the
// reference's tangle becomes the line under a name, and ends at signal().
const TANGLE = [
  "M64 100",
  "C 30 174, 150 184, 124 120",
  "C 104 70, 24 136, 84 190",
  "C 134 234, 200 124, 164 102",
  "C 128 82, 112 226, 186 234",
  "C 250 240, 254 154, 214 162",
  "C 176 170, 196 266, 160 284",
  "C 140 296, 150 300, 182 300",
  "L 324 300",
].join(" ");

// The line ends exactly at the centre of the signal node, so the token that
// rides it comes to rest in the middle of the dark circle.
const END = { x: 324, y: 300 };

// Flat shapes under the line, the processes it runs through (the faces
// reference: the drawn line is not kept inside the colour). Two sit half
// outside the panel, the way the chair sits half outside its green.
const SHAPES = [
  { cx: 118, cy: 150, r: 38, fill: "var(--coral-mark)" },
  { cx: 226, cy: 196, r: 28, fill: "var(--sticky)" },
  { cx: 336, cy: -4, r: 34, fill: "var(--mist)" },
  { cx: -6, cy: 318, r: 30, fill: "var(--lavender)" },
];

export function SignalFigure({ className = "" }: { className?: string }) {
  const { wait, signal } = site.hero.figure;
  return (
    <div className={`relative ${className}`}>
      <div className="soft-raised relative aspect-[400/360] rounded-app bg-sage">
        <svg aria-hidden viewBox="0 0 400 360" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            {/* Roughens every stroke it is applied to into a crayon line. */}
            <filter id="hero-crayon" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="2.4" />
            </filter>
          </defs>

          {SHAPES.map((s) => (
            <circle key={`${s.cx}-${s.cy}`} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
          ))}

          <path
            id="hero-tangle"
            d={TANGLE}
            pathLength={1}
            className="hero-draw"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#hero-crayon)"
          />

          {/* Three short strokes off the end node: the signal going out. */}
          <g stroke="var(--foreground)" strokeWidth="2.5" strokeLinecap="round" filter="url(#hero-crayon)" className="hero-spark">
            <path d={`M${END.x + 30} ${END.y - 24} l 10 -10`} />
            <path d={`M${END.x + 34} ${END.y} l 14 0`} />
            <path d={`M${END.x + 30} ${END.y + 24} l 10 10`} />
          </g>
          {/* A small four-point spark, as the line-drawn hero reference has. */}
          <path
            d="M318 120 q 3 14 14 16 q -11 2 -14 16 q -3 -14 -14 -16 q 11 -2 14 -16 z"
            fill="var(--foreground)"
          />

          {/* Where the signal lands: the Binary Semaphore "b." tile, which pops
              in as the line finishes drawing (globals.css, .hero-logo). */}
          <g className="hero-logo" transform={`translate(${END.x - 22} ${END.y - 22}) scale(${44 / 512})`}>
            {/* The panel's own ink, so it stays a dark tile on the green in
                either theme (the page logo turns light on the dark desk). */}
            <rect width="512" height="512" rx="140" fill="var(--foreground)" />
            <g transform="translate(108.40 365.80)">
              <path d={B} fill="var(--background)" />
              <path d={B_DOT} transform="translate(203.70 0)" fill="var(--logo-dot)" />
            </g>
          </g>

          {/* A token riding the line from wait() to signal(); hidden when
              motion is not welcome (globals.css, .signal-dot). */}
          <circle className="signal-dot" r="5" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2">
            <animateMotion dur="7s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.1;0.85;1" calcMode="linear">
              <mpath href="#hero-tangle" />
            </animateMotion>
          </circle>

          <text x="64" y="74" textAnchor="middle" className="fill-foreground font-mono text-[13px]">
            {wait}
          </text>
          <text x={END.x - 18} y={END.y + 42} textAnchor="middle" className="fill-foreground font-mono text-[13px]">
            {signal}
          </text>
        </svg>
      </div>
    </div>
  );
}
