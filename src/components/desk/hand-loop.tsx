/**
 * The one hand mark on a screen (principle 4): a coral loop drawn round a
 * word, drawing itself once unless motion is reduced (.desk-loop). The loop
 * is decoration; the word is still plain text.
 */
export function HandLoop({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`relative inline-block ${className}`}>
      {children}
      <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="desk-loop pointer-events-none absolute -inset-x-[20%] -inset-y-[20%] h-[140%] w-[140%]">
        <path
          d="M30 110 C 20 30, 360 10, 385 90 C 400 170, 90 200, 40 150 C 20 130, 60 95, 120 92"
          fill="none"
          stroke="var(--coral-mark)"
          strokeWidth="4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
