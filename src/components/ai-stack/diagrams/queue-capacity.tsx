"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

// Each job (summarise one uploaded document) holds a worker for 12 seconds,
// so one worker finishes 5 jobs a minute.
const SERVICE_S = 12;
const PER_WORKER = 60 / SERVICE_S;
const ARRIVALS = [20, 40, 60]; // jobs arriving per minute
const WORKERS = [4, 8, 12];
const MINUTES = 10;

/**
 * A job queue as arithmetic. Jobs arrive at a steady rate; each worker
 * finishes five a minute. When workers can keep up, the queue stays near
 * empty; when they cannot, it grows every minute without limit, and so does
 * the wait. Little's law ties them together: jobs in the system equal the
 * arrival rate times the time each one spends there.
 */
export function QueueCapacity() {
  const [arrive, setArrive] = useState(60);
  const [workers, setWorkers] = useState(8);
  const capacity = workers * PER_WORKER;
  const utilisation = arrive / capacity;
  const growth = Math.max(0, arrive - capacity); // backlog added per minute
  const backlog = Array.from({ length: MINUTES + 1 }, (_, m) => growth * m);
  const max = Math.max(60, ...backlog);
  const waitEnd = growth ? backlog[MINUTES] / capacity : 0; // minutes a new job waits at the end

  return (
    <Figure
      title="when a queue keeps up, and when it cannot"
      controls={
        <div className="grid w-full gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm text-muted sm:w-44">jobs arriving a minute</span>
            {ARRIVALS.map((a) => (
              <Choice key={a} on={a === arrive} onClick={() => setArrive(a)}>
                {a}
              </Choice>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm text-muted sm:w-44">workers</span>
            {WORKERS.map((w) => (
              <Choice key={w} on={w === workers} onClick={() => setWorkers(w)}>
                {w}
              </Choice>
            ))}
          </div>
        </div>
      }
      caption={`Each job takes ${SERVICE_S} seconds of a worker, so a worker finishes ${PER_WORKER} a minute. The chart is the backlog over ten minutes of steady arrivals. Real arrivals come in bursts, so leave headroom: aim for utilisation well below 100%.`}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] md:items-end">
        <div>
          <div className="flex h-36 items-end gap-1" role="img" aria-label={`Backlog after ten minutes: ${backlog[MINUTES]} jobs`}>
            {backlog.map((b, m) => (
              <div key={m} className="flex flex-1 flex-col items-center justify-end gap-1">
                <div className={`w-full rounded-t-[3px] ${growth ? "bg-coral-mark" : utilisation >= 1 ? "bg-sticky" : "bg-sage"}`} style={{ height: `${Math.max(2, (b / max) * 128)}px` }} />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-xs text-muted">
            <span>minute 0</span>
            <span>minute {MINUTES}</span>
          </div>
        </div>
        <dl aria-live="polite" className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-[0.75rem] bg-inset px-2 py-3">
            <dt className="text-xs text-muted">capacity a minute</dt>
            <dd className="font-mono text-lg font-semibold">{capacity}</dd>
          </div>
          <div className={`rounded-[0.75rem] px-2 py-3 ${utilisation >= 1 ? "bg-coral-mark/30" : utilisation > 0.8 ? "bg-sticky" : "bg-sage"}`}>
            <dt className="text-xs">utilisation</dt>
            <dd className="font-mono text-lg font-semibold">{Math.round(utilisation * 100)}%</dd>
          </div>
          <div className="col-span-2 rounded-[0.75rem] bg-inset px-2 py-3">
            <dt className="text-xs text-muted">{growth ? "backlog after ten minutes" : "backlog"}</dt>
            <dd className="font-mono text-lg font-semibold">{growth ? `${backlog[MINUTES]} jobs, ${waitEnd.toFixed(1)} min wait` : utilisation >= 1 ? "no headroom" : "keeps up"}</dd>
            {!growth && utilisation >= 1 ? <dd className="mt-1 text-xs leading-snug">On average it keeps pace, but any burst grows a queue that never drains.</dd> : null}
          </div>
          {growth ? null : (
            <div className="col-span-2 rounded-[0.75rem] bg-inset px-2 py-3">
              <dt className="text-xs text-muted">in progress at once (L = &lambda;W)</dt>
              <dd className="font-mono text-base font-semibold">
                {arrive} a min &times; {SERVICE_S} s = {(arrive * SERVICE_S) / 60} jobs
              </dd>
            </div>
          )}
        </dl>
      </div>
    </Figure>
  );
}
