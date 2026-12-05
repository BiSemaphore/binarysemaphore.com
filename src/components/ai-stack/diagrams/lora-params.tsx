"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

const D = 4096; // the width of one attention projection in a 7B model
const LAYERS = 32;
const MATRICES = 2; // LoRA on the query and value projections, the common default
const MODEL = 7_000_000_000;
const RANKS = [4, 8, 16, 64];

const n = (x: number) => x.toLocaleString("en-US");

/**
 * LoRA as arithmetic. Full fine-tuning changes every weight of a 4096 by 4096
 * matrix; LoRA freezes it and learns two thin matrices, B (4096 x r) and
 * A (r x 4096), whose product is the change. Pick the rank r and see how
 * many numbers are trained, for one matrix and for a whole 7B model.
 */
export function LoraParams() {
  const [r, setR] = useState(8);
  const full = D * D;
  const lora = 2 * D * r;
  const share = lora / full;
  const whole = lora * MATRICES * LAYERS;

  // Memory to train, roughly: full fine-tuning with Adam keeps weights,
  // gradients and two optimiser moments, about 16 bytes a parameter. LoRA
  // keeps the frozen weights at 2 bytes (16-bit) or 0.5 bytes (4-bit, QLoRA).
  const rows = [
    { label: "full fine-tune", gb: (MODEL * 16) / 1e9, tone: "bg-lavender" },
    { label: "LoRA, 16-bit base", gb: (MODEL * 2 + whole * 16) / 1e9, tone: "bg-mist" },
    { label: "QLoRA, 4-bit base", gb: (MODEL * 0.5 + whole * 16) / 1e9, tone: "bg-sage" },
  ];
  const max = rows[0].gb;

  return (
    <Figure
      title="what LoRA trains, and what it saves"
      controls={RANKS.map((x) => (
        <Choice key={x} on={x === r} onClick={() => setR(x)}>
          rank {x}
        </Choice>
      ))}
      caption="One 4096 by 4096 matrix, then a 7B model with LoRA on the query and value projections of its 32 layers. Memory is the rough rule of thumb before activations: about 16 bytes per trained parameter with Adam, 2 bytes per frozen 16-bit weight, half a byte at 4 bits."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {/* The matrix and its two thin factors, drawn to scale in width. */}
        <div className="flex items-center justify-center gap-3" aria-hidden>
          <div className="flex size-32 items-center justify-center rounded-[0.5rem] bg-lavender font-mono text-xs">W 4096²</div>
          <span className="text-lg">+</span>
          <div className="rounded-[0.25rem] bg-coral-mark" style={{ width: Math.max(3, (r / D) * 128 * 8), height: 128 }} title="B" />
          <span className="text-lg">&times;</span>
          <div className="rounded-[0.25rem] bg-coral-mark" style={{ width: 128, height: Math.max(3, (r / D) * 128 * 8) }} title="A" />
        </div>
        <dl aria-live="polite" className="grid grid-cols-2 gap-2 self-center text-center">
          <div className="rounded-[0.75rem] bg-inset px-2 py-3">
            <dt className="text-xs text-muted">full, one matrix</dt>
            <dd className="font-mono text-base font-semibold">{n(full)}</dd>
          </div>
          <div className="rounded-[0.75rem] bg-inset px-2 py-3">
            <dt className="text-xs text-muted">LoRA, one matrix</dt>
            <dd className="font-mono text-base font-semibold">{n(lora)}</dd>
          </div>
          <div className="rounded-[0.75rem] bg-sage px-2 py-3">
            <dt className="text-xs">share trained</dt>
            <dd className="font-mono text-base font-semibold">{(share * 100).toFixed(2)}%</dd>
          </div>
          <div className="rounded-[0.75rem] bg-inset px-2 py-3">
            <dt className="text-xs text-muted">whole 7B model</dt>
            <dd className="font-mono text-base font-semibold">{(whole / 1e6).toFixed(1)}M</dd>
          </div>
        </dl>
      </div>
      <p className="mt-2 text-center text-xs text-muted">the coral strips are B and A; their width grows with the rank (drawn 8 times wider so rank 4 is visible)</p>

      <ul className="mt-5 space-y-2">
        {rows.map((row) => (
          <li key={row.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm sm:grid-cols-[9.5rem_minmax(0,1fr)_4.5rem]">
            <span>{row.label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-inset">
              <span className={`block h-full rounded-full ${row.tone}`} style={{ width: `${Math.max(1.5, (row.gb / max) * 100)}%` }} />
            </span>
            <span className="text-right font-mono">{row.gb.toFixed(1)} GB</span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}
