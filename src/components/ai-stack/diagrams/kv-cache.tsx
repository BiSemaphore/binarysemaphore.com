"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

const MODELS = [
  { name: "7B, every head has its own keys", params: 7e9, layers: 32, kvHeads: 32, dHead: 128 },
  { name: "8B, keys shared across heads", params: 8e9, layers: 32, kvHeads: 8, dHead: 128 },
];
const PRECISION = [
  { name: "16-bit", bytes: 2 },
  { name: "8-bit", bytes: 1 },
  { name: "4-bit", bytes: 0.5 },
];
const CONTEXTS = [1024, 4096, 16384, 32768];
const USERS = [1, 4, 16];
const GPUS = [24, 48, 80];
const GB = 1024 ** 3;

/**
 * How much GPU memory a model needs: the weights, plus a KV cache that grows
 * with every token of context and every user served at once. Computed with
 * the formula from this chapter; the cache is kept at 16-bit.
 */
export function KvCache() {
  const [m, setM] = useState(0);
  const [pr, setPr] = useState(0);
  const [ctx, setCtx] = useState(1);
  const [u, setU] = useState(0);
  const model = MODELS[m];
  const weights = (model.params * PRECISION[pr].bytes) / GB;
  const perToken = 2 * model.layers * model.kvHeads * model.dHead * 2;
  const kv = (perToken * CONTEXTS[ctx] * USERS[u]) / GB;
  const total = weights + kv;
  const scale = Math.max(80, total) * 1.05;
  const fits = GPUS.find((g) => g >= total * 1.1);

  const row = (label: string, opts: React.ReactNode) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-20 font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{label}</span>
      {opts}
    </div>
  );

  return (
    <Figure
      title="what fits on a GPU"
      caption={`The KV cache is 2 × layers × key heads × head size × 2 bytes per token: ${(perToken / 1024).toFixed(0)} KB per token for this model. Sharing keys across heads (the second model) cuts it by four. A GPU also needs headroom, so leave about ten percent free.`}
    >
      <div className="space-y-2">
        {row("model", MODELS.map((x, i) => <Choice key={x.name} on={i === m} onClick={() => setM(i)}>{x.name}</Choice>))}
        {row("weights", PRECISION.map((x, i) => <Choice key={x.name} on={i === pr} onClick={() => setPr(i)}>{x.name}</Choice>))}
        {row("context", CONTEXTS.map((x, i) => <Choice key={x} on={i === ctx} onClick={() => setCtx(i)}>{x.toLocaleString("en")} tokens</Choice>))}
        {row("users", USERS.map((x, i) => <Choice key={x} on={i === u} onClick={() => setU(i)}>{x} at once</Choice>))}
      </div>

      <div className="relative mt-8 h-14 border-2 border-ink bg-paper-white" role="img" aria-label={`Weights ${weights.toFixed(1)} GB plus KV cache ${kv.toFixed(1)} GB, total ${total.toFixed(1)} GB.`}>
        <div className="absolute inset-y-0 left-0 bg-mist" style={{ width: `${(weights / scale) * 100}%` }} />
        <div className="absolute inset-y-0 bg-marker" style={{ left: `${(weights / scale) * 100}%`, width: `${(kv / scale) * 100}%` }} />
        {GPUS.map((g) => (
          <div key={g} className="absolute -top-6 bottom-0 border-l-2 border-dashed border-coral-mark" style={{ left: `${(g / scale) * 100}%` }}>
            <span className="absolute -top-0.5 right-1 font-typed text-[0.6875rem] whitespace-nowrap">{g} GB</span>
          </div>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 font-typed text-xs" aria-live="polite">
        <div className="bg-mist px-3 py-2">
          <dt>weights</dt>
          <dd className="font-aside text-xl font-light">{weights.toFixed(1)} GB</dd>
        </div>
        <div className="bg-marker px-3 py-2">
          <dt>KV cache</dt>
          <dd className="font-aside text-xl font-light">{kv.toFixed(1)} GB</dd>
        </div>
        <div className="bg-paper px-3 py-2">
          <dt>needs</dt>
          <dd className="font-aside text-xl font-light">{fits ? `a ${fits} GB GPU` : "more than one GPU"}</dd>
        </div>
      </dl>
    </Figure>
  );
}
