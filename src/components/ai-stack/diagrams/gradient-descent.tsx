"use client";

import { useState } from "react";
import { ArrowHead, Choice, CORAL, Figure, INK, MARKER } from "@/components/ai-stack/diagrams/kit";

// L(θ) = (θ - 3)² + 1, so the best θ is 3 and the gradient is 2(θ - 3).
const loss = (t: number) => (t - 3) ** 2 + 1;
const grad = (t: number) => 2 * (t - 3);
const START = -2;
const STEPS = 8;
const RATES = [
  { eta: 0.05, note: "Too small: every step is safe and tiny, and after eight of them it is still far from the bottom." },
  { eta: 0.3, note: "About right: big steps while the slope is steep, small ones near the bottom. It settles at θ = 3." },
  { eta: 0.9, note: "Too big: each step overshoots to the other side. It still gets there, bouncing the whole way." },
  { eta: 1.05, note: "Far too big: every overshoot lands higher than the last, and the loss explodes. This is divergence." },
];

/**
 * Gradient descent on a real curve: pick a learning rate and see the eight
 * steps it takes. Every point is computed with θ ← θ - η · 2(θ - 3).
 */
export function GradientDescent() {
  const [r, setR] = useState(1);
  const eta = RATES[r].eta;
  const path = [START];
  for (let i = 0; i < STEPS; i++) path.push(path[i] - eta * grad(path[i]));

  // Plot θ in [-3, 9] against loss in [0, 40].
  const X = (t: number) => 40 + ((t + 3) / 12) * 460;
  const Y = (l: number) => 270 - (Math.min(l, 40) / 40) * 240;
  const curve = Array.from({ length: 121 }, (_, i) => -3 + i * 0.1)
    .map((t, i) => `${i ? "L" : "M"} ${X(t).toFixed(1)} ${Y(loss(t)).toFixed(1)}`)
    .join(" ");
  const shown = path.filter((t) => t > -3 && t < 9 && loss(t) <= 40);

  return (
    <Figure
      title="gradient descent, step by step"
      controls={RATES.map((x, i) => (
        <Choice key={x.eta} on={i === r} onClick={() => setR(i)}>
          learning rate η = {x.eta}
        </Choice>
      ))}
      caption={RATES[r].note}
    >
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_13rem]">
        <svg viewBox="0 0 520 300" role="img" aria-label={`Eight steps with learning rate ${eta}, ending at theta ${path[STEPS].toFixed(2)}, loss ${loss(path[STEPS]).toFixed(2)}.`}>
          <defs>
            <ArrowHead id="gd-a" />
            <ArrowHead id="gd-c" color={CORAL} />
          </defs>
          <line x1={40} y1={270} x2={510} y2={270} stroke={INK} strokeWidth={1.5} markerEnd="url(#gd-a)" filter="url(#field-dry)" />
          <line x1={40} y1={270} x2={40} y2={20} stroke={INK} strokeWidth={1.5} markerEnd="url(#gd-a)" filter="url(#field-dry)" />
          <path d={curve} fill="none" stroke={INK} strokeWidth={2.5} filter="url(#field-dry)" />
          {shown.slice(1).map((t, i) => (
            <line key={i} x1={X(shown[i])} y1={Y(loss(shown[i]))} x2={X(t)} y2={Y(loss(t))} stroke={CORAL} strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#gd-c)" />
          ))}
          {shown.map((t, i) => (
            <circle key={i} cx={X(t)} cy={Y(loss(t))} r={i === 0 ? 7 : 5} fill={i === 0 ? "var(--paper-white)" : MARKER} stroke={INK} strokeWidth={2} />
          ))}
          <text x={X(3)} y={290} textAnchor="middle" fontFamily="var(--font-typed)" fontSize="12" fill={INK}>
            θ = 3, the bottom
          </text>
          <text x={X(START) + 12} y={Y(loss(START)) + 4} fontFamily="var(--font-hand)" fontSize="19" fill={INK}>
            start
          </text>
          <text x={500} y={262} textAnchor="end" fontFamily="var(--font-typed)" fontSize="11" fill={INK}>
            θ (the parameter)
          </text>
          <text x={48} y={26} fontFamily="var(--font-typed)" fontSize="11" fill={INK}>
            loss
          </text>
        </svg>
        <div>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">the steps</p>
          <ol className="mt-2 font-typed text-xs tabular-nums" aria-live="polite">
            {path.map((t, i) => (
              <li key={i} className={`flex justify-between gap-3 px-2 py-0.5 ${i === STEPS ? "bg-marker" : ""}`}>
                <span>step {i}</span>
                <span>θ = {Math.abs(t) > 999 ? t.toExponential(1) : t.toFixed(2)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Figure>
  );
}
