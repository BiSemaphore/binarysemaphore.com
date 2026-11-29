const COLS: Record<number, string> = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5" };

/**
 * Steps in order on one dashed path (principle 7, ref 107). On a wide screen
 * the stops alternate high and low and a wave joins their dots; on a phone
 * they stack and the path runs down the left edge. The path is decoration;
 * the ordered list carries the order.
 */
export function StepsPath({ steps }: { steps: { title: string; body: string }[] }) {
  const n = steps.length;
  const col = 1000 / n;
  const LOW = 152;
  // Dot centres in a 1000 x 160 box: each column's left edge, high or low.
  // High stops sit at y 8 with their text under the dot; low stops sit at
  // y 152, below the box, with their text further down.
  const pts = steps.map((_, i) => [i * col + 8, i % 2 ? LOW : 8] as const);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    // Going down, the line stays above the high stop's text and drops just
    // before the next dot; going up, it climbs through the empty space over
    // the low stop. Either way it never crosses a word.
    d +=
      y0 < y1
        ? ` C ${x1 - col * 0.12} ${y0}, ${x1 - col * 0.04} ${y0 + 20}, ${x1} ${y1}`
        : ` C ${x0 + col * 0.5} ${y0}, ${x0 + col * 0.5} ${y1}, ${x1} ${y1}`;
  }
  // A short tail off the last stop, so the path carries on past the list.
  const [lx, ly] = pts[n - 1];
  const tx = Math.min(lx + col * 0.9, 996);
  d += ` C ${lx + col * 0.45} ${ly}, ${lx + col * 0.45} ${ly ? 8 : LOW}, ${tx} ${ly ? 20 : LOW - 12}`;

  return (
    <div className="desk-path-scope relative mt-14">
      <svg aria-hidden viewBox="0 0 1000 160" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-40 w-full md:block">
        {/* A solid stroke in a mask reveals the dashed path as it draws
            (desk-path-draw). One steps path per page, so the id is fixed. */}
        <defs>
          <mask id="desk-steps-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="160">
            <path d={d} fill="none" stroke="white" strokeWidth="14" pathLength={1} className="desk-path-draw" />
          </mask>
        </defs>
        <path d={d} mask="url(#desk-steps-mask)" fill="none" stroke="var(--coral-mark)" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className={`relative grid gap-10 border-l-[3px] border-dotted border-coral-mark pl-7 md:gap-0 md:border-0 md:pl-0 ${COLS[n] ?? "md:grid-cols-4"}`}>
        {steps.map((step, i) => (
          <li key={step.title} className={`relative md:pr-8 ${i % 2 ? "md:mt-36" : ""}`}>
            <span aria-hidden className="absolute top-1 -left-[2.2rem] size-4 rounded-full bg-foreground md:static md:mb-3 md:block" />
            <h3 className="font-label text-xl font-bold uppercase leading-tight tracking-[0.05em]">{step.title}</h3>
            <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
