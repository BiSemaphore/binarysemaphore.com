"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

type Input = {
  id: string;
  label: string;
  /** How the encoder sees it: tiles across and down, patches per tile side. */
  tiles: number;
  grid: number;
  tokens: number;
  how: string;
};

// A CLIP-style vision encoder at 336 pixels with 14 pixel patches, the
// arrangement LLaVA-1.5 uses: 24 x 24 = 576 patches, one token each, one view.
// LLaVA-NeXT handles a high-resolution image by cutting it into 336 pixel
// tiles plus one shrunk overview. Audio for comparison: Whisper turns 30
// seconds into 1,500 encoder frames.
const INPUTS: Input[] = [
  { id: "small", label: "photo, 336 px", tiles: 1, grid: 24, tokens: 576, how: "Resized to 336 by 336 and cut into 14 pixel patches: 24 across, 24 down, 576 patches. Each becomes one token-sized embedding." },
  { id: "large", label: "scan, 672 px", tiles: 2, grid: 24, tokens: 2880, how: "Too detailed for one pass, so it is cut into four 336 pixel tiles, plus one shrunk overview of the whole page: five times 576 is 2,880 tokens." },
  { id: "audio", label: "audio, 30 s", tiles: 0, grid: 0, tokens: 1500, how: "Speech is turned into a spectrogram and encoded in 20 millisecond steps: 30 seconds become 1,500 frames before any text is produced." },
];

/**
 * What a picture costs in tokens. A vision encoder cuts an image into square
 * patches and turns each into one embedding the language model reads like a
 * token; a bigger image means more tiles and more tokens. Audio goes the same
 * way, in time steps instead of squares.
 */
export function ImageTokens() {
  const [id, setId] = useState("small");
  const x = INPUTS.find((i) => i.id === id)!;
  const cells = x.grid * Math.max(1, x.tiles);

  return (
    <Figure
      title="how an image becomes tokens"
      controls={INPUTS.map((i) => (
        <Choice key={i.id} on={i.id === id} onClick={() => setId(i.id)}>
          {i.label}
        </Choice>
      ))}
      caption="Real values from open models: a CLIP-style encoder at 336 pixels with 14 pixel patches (one view in LLaVA-1.5; tiles plus an overview in LLaVA-NeXT) and Whisper for audio. Commercial models use their own sizes, but the arithmetic is the same: detail costs tokens, and tokens cost money and context."
    >
      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        {x.tiles ? (
          <div className="mx-auto w-full max-w-[18rem]">
            <svg viewBox={`0 0 ${cells} ${cells}`} className="aspect-square w-full rounded-[0.75rem] bg-mist" aria-hidden>
              {/* Patch lines, every patch; tile lines heavier. */}
              {Array.from({ length: cells - 1 }, (_, i) => (
                <g key={i} stroke="var(--ink)" strokeOpacity={(i + 1) % x.grid === 0 ? 0.9 : 0.18} strokeWidth={(i + 1) % x.grid === 0 ? 0.35 : 0.08}>
                  <line x1={i + 1} y1="0" x2={i + 1} y2={cells} />
                  <line x1="0" y1={i + 1} x2={cells} y2={i + 1} />
                </g>
              ))}
              {/* One patch picked out, to show the unit. */}
              <rect x="3" y="3" width="1" height="1" fill="var(--coral-mark)" />
            </svg>
            <p className="mt-2 text-center text-xs text-muted">
              {x.tiles > 1 ? `${x.tiles * x.tiles} tiles of ${x.grid} x ${x.grid} patches, plus an overview` : `${x.grid} x ${x.grid} patches`}; coral is one patch
            </p>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[18rem]" aria-hidden>
            <svg viewBox="0 0 150 60" className="w-full rounded-[0.75rem] bg-mist">
              {Array.from({ length: 150 }, (_, i) => {
                const h = 6 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)) * 44;
                return <rect key={i} x={i} y={30 - h / 2} width="0.6" height={h} fill="var(--ink)" opacity={i === 20 ? 1 : 0.5} />;
              })}
              <rect x="20" y="2" width="1" height="56" fill="var(--coral-mark)" />
            </svg>
            <p className="mt-2 text-center text-xs text-muted">each bar stands for ten frames; coral marks one</p>
          </div>
        )}
        <div aria-live="polite">
          <p className="font-punch text-[3rem] font-extrabold leading-none tracking-[-0.04em]">{x.tokens.toLocaleString("en-US")}</p>
          <p className="mt-1 text-sm text-muted">{x.tiles ? "image tokens" : "audio frames"}, before a single word of your question</p>
          <p className="mt-4 text-sm leading-relaxed">{x.how}</p>
        </div>
      </div>
    </Figure>
  );
}
