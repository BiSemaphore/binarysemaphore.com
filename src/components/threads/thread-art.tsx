/**
 * Each thread's cover, drawn as the idea the thread explains (the same
 * language as components/product-art: few marks, flat colour, one ink line,
 * one idea, .agents/skills/app-feel illustration refs 01 and 06). They
 * replace the stock photos the threads had before the new look. All are
 * aria-hidden: the title beside them carries the meaning.
 *
 * A thread without its own drawing gets the generic one, a thread with three
 * knots, so a new thread never ships without a cover.
 */

/** One soft panel colour per thread, behind its drawing. */
export const THREAD_TONE: Record<string, string> = {
  "what-is-a-binary-semaphore": "bg-mist",
  "how-semantic-search-works": "bg-sage",
  "an-mcp-server-for-your-notes": "bg-lavender",
  "what-local-first-buys-you": "bg-pear",
  "why-typescript-7-is-written-in-go": "bg-sticky",
  "upgrading-to-typescript-7": "bg-mist",
  "claude-routines-and-cron": "bg-sage",
  "react-is-still-javascript": "bg-lavender",
  "weakref-vs-finalizationregistry-nodejs": "bg-pear",
};

const INK = "var(--ink)";
const PAPER = "var(--paper-white)";
const CORAL = "var(--coral-mark)";
const LINE = 1.75;

/** One token, one gate: a single runner holds it while the rest wait. */
function SemaphoreArt() {
  return (
    <>
      <line x1="30" y1="120" x2="290" y2="120" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      {/* The gate. */}
      <rect x="168" y="70" width="14" height="100" rx="7" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      {/* Waiting, in order. */}
      {[60, 92, 124].map((x) => (
        <circle key={x} cx={x} cy="120" r="11" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      ))}
      {/* Through the gate, holding the token. */}
      <circle cx="230" cy="120" r="14" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <text x="146" y="58" fontFamily="var(--font-mono), monospace" fontSize="13" fill={INK}>wait()</text>
      <text x="206" y="196" fontFamily="var(--font-mono), monospace" fontSize="13" fill={INK}>signal()</text>
    </>
  );
}

/** A query among stored meanings, joined to its three nearest. */
function SemanticArt() {
  const dots: [number, number][] = [
    [58, 52], [96, 170], [130, 40], [250, 60], [270, 168], [210, 186], [52, 130], [282, 112], [180, 34],
  ];
  const near: [number, number][] = [[136, 98], [196, 134], [170, 156]];
  return (
    <>
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={PAPER} stroke={INK} strokeWidth="1.25" opacity="0.6" />
      ))}
      <circle cx="168" cy="112" r="58" fill="none" stroke={INK} strokeWidth="1.25" strokeDasharray="4 5" />
      {near.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <line x1="168" y1="112" x2={x} y2={y} stroke={INK} strokeWidth="1.5" />
          <circle cx={x} cy={y} r="9" fill={CORAL} stroke={INK} strokeWidth={LINE} />
        </g>
      ))}
      {/* The query. */}
      <rect x="160" y="104" width="16" height="16" rx="3" fill={INK} />
    </>
  );
}

/** Notes on one side, a model on the other, one plug between them. */
function McpArt() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={40 + i * 8} y={58 + i * 10} width="86" height="104" rx="6" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      ))}
      {[96, 110, 124, 138].map((y, i) => (
        <rect key={y} x="70" y={y} width={[52, 40, 48, 30][i]} height="5" rx="2.5" fill={INK} opacity="0.3" />
      ))}
      {/* The protocol: one line, a plug in the middle. */}
      <line x1="142" y1="120" x2="210" y2="120" stroke={INK} strokeWidth={LINE} />
      <rect x="164" y="108" width="24" height="24" rx="6" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <line x1="171" y1="102" x2="171" y2="108" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <line x1="181" y1="102" x2="181" y2="108" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <rect x="210" y="92" width="78" height="56" rx="10" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <text x="249" y="125" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="14" fill={INK}>model</text>
    </>
  );
}

/** Your data inside your machine; the cloud outside, dashed and optional. */
function OnDeviceArt() {
  return (
    <>
      <path d="M214 62 a22 22 0 0 1 42 -6 a18 18 0 0 1 22 26 h-70 a16 16 0 0 1 6 -20 z" fill="none" stroke={INK} strokeWidth="1.25" strokeDasharray="4 5" />
      <rect x="64" y="70" width="150" height="96" rx="8" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <path d="M44 176 h190 l-12 14 h-166 z" fill={PAPER} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
      {/* The data, on the device. */}
      <ellipse cx="139" cy="100" rx="30" ry="9" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <path d="M109 100 v34 a30 9 0 0 0 60 0 v-34" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <path d="M109 117 a30 9 0 0 0 60 0" fill="none" stroke={INK} strokeWidth={LINE} />
    </>
  );
}

/** The same compile, before and after the port: one long bar, one short. */
function FasterArt() {
  return (
    <>
      <text x="48" y="74" fontFamily="var(--font-mono), monospace" fontSize="13" fill={INK}>tsc, before</text>
      <rect x="48" y="84" width="224" height="22" rx="11" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <text x="48" y="146" fontFamily="var(--font-mono), monospace" fontSize="13" fill={INK}>tsc, in Go</text>
      <rect x="48" y="156" width="26" height="22" rx="11" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <path d="M90 167 h26" stroke={INK} strokeWidth={LINE} strokeLinecap="round" strokeDasharray="2 5" />
    </>
  );
}

/** An upgrade as steps you can tick off, from one version to the next. */
function UpgradeArt() {
  const steps = [72, 106, 140];
  return (
    <>
      <rect x="70" y="40" width="180" height="150" rx="8" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      {steps.map((y, i) => (
        <g key={y}>
          <rect x="90" y={y} width="20" height="20" rx="5" fill={i < 2 ? INK : PAPER} stroke={INK} strokeWidth={LINE} />
          {i < 2 ? <path d={`M95 ${y + 10} l4 4 l7 -8`} fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> : null}
          <rect x="122" y={y + 7} width={[96, 80, 104][i]} height="6" rx="3" fill={INK} opacity={i < 2 ? 0.3 : 0.6} />
        </g>
      ))}
      <rect x="196" y="26" width="76" height="28" rx="14" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <text x="234" y="45" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="13" fill={INK}>6 → 7</text>
    </>
  );
}

/** A schedule: a clock face, and the runs it starts, at fixed times. */
function CronArt() {
  return (
    <>
      <circle cx="104" cy="112" r="62" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={104 + Math.sin(a) * 52} y1={112 - Math.cos(a) * 52} x2={104 + Math.sin(a) * 58} y2={112 - Math.cos(a) * 58} stroke={INK} strokeWidth="1.5" />;
      })}
      <line x1="104" y1="112" x2="104" y2="72" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <line x1="104" y1="112" x2="132" y2="124" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <circle cx="104" cy="112" r="4" fill={INK} />
      {/* The runs it starts. */}
      {[58, 104, 150].map((y, i) => (
        <g key={y}>
          <rect x="196" y={y - 14} width="88" height="28" rx="6" fill={i === 1 ? CORAL : PAPER} stroke={INK} strokeWidth={LINE} />
          <rect x="208" y={y - 3} width={[52, 60, 44][i]} height="6" rx="3" fill={INK} opacity="0.45" />
        </g>
      ))}
    </>
  );
}

/** JSX on the left is a function call on the right: the same thing. */
function JsxArt() {
  return (
    <>
      <rect x="24" y="72" width="124" height="76" rx="8" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <text x="86" y="116" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="17" fill={INK}>&lt;App /&gt;</text>
      <path d="M156 110 h20 m-7 -7 l7 7 l-7 7" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" strokeLinejoin="round" />
      <rect x="184" y="72" width="112" height="76" rx="8" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      <text x="240" y="116" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="17" fill={INK}>App()</text>
    </>
  );
}

/** A strong reference holds the object; a weak one does not, so the
 *  collector can take it, and a registry hears when it has gone. */
function WeakRefArt() {
  return (
    <>
      <rect x="30" y="52" width="70" height="34" rx="8" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <text x="65" y="74" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="12" fill={INK}>strong</text>
      <rect x="30" y="134" width="70" height="34" rx="8" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <text x="65" y="156" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="12" fill={INK}>weak</text>
      {/* The strong reference: a solid line. The weak one: dashed. */}
      <path d="M100 69 C 140 69, 140 104, 172 108" fill="none" stroke={INK} strokeWidth={LINE} />
      <path d="M100 151 C 140 151, 140 118, 172 114" fill="none" stroke={INK} strokeWidth={LINE} strokeDasharray="4 5" />
      <circle cx="194" cy="111" r="22" fill={CORAL} stroke={INK} strokeWidth={LINE} />
      {/* The collector's bin, and the registry's note that it has run. */}
      <path d="M244 92 h44 l-5 50 h-34 z" fill={PAPER} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
      <line x1="240" y1="92" x2="292" y2="92" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <path d="M222 111 h16" stroke={INK} strokeWidth={LINE} strokeLinecap="round" strokeDasharray="2 4" />
      <rect x="236" y="160" width="60" height="26" rx="6" fill={PAPER} stroke={INK} strokeWidth={LINE} />
      <path d="M250 173 l5 5 l9 -10" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** Any other thread: a thread with three knots, the site's own mark. */
function GenericThreadArt() {
  return (
    <>
      <path d="M30 140 C 90 60, 140 180, 190 110 S 270 60, 292 100" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      {[[76, 104], [168, 128], [262, 78]].map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r="10" fill={i === 1 ? CORAL : PAPER} stroke={INK} strokeWidth={LINE} />
      ))}
    </>
  );
}

export const THREAD_ART: Record<string, () => React.JSX.Element> = {
  "what-is-a-binary-semaphore": SemaphoreArt,
  "how-semantic-search-works": SemanticArt,
  "an-mcp-server-for-your-notes": McpArt,
  "what-local-first-buys-you": OnDeviceArt,
  "why-typescript-7-is-written-in-go": FasterArt,
  "upgrading-to-typescript-7": UpgradeArt,
  "claude-routines-and-cron": CronArt,
  "react-is-still-javascript": JsxArt,
  "weakref-vs-finalizationregistry-nodejs": WeakRefArt,
};

/** A thread's cover: its drawing on its colour, filling the box it is given. */
export function ThreadArt({ slug, className = "" }: { slug: string; className?: string }) {
  const Art = THREAD_ART[slug] ?? GenericThreadArt;
  return (
    <div aria-hidden className={`flex items-center justify-center overflow-hidden ${THREAD_TONE[slug] ?? "bg-mist"} ${className}`}>
      <svg viewBox="0 0 320 220" className="h-full max-h-full w-auto max-w-full p-[6%]">
        <Art />
      </svg>
    </div>
  );
}
