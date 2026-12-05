"use client";

import { RagPipeline } from "@/components/ai-stack/diagrams/rag-pipeline";
import { EmbeddingSpace } from "@/components/ai-stack/diagrams/embedding-space";
import { Chunking } from "@/components/ai-stack/diagrams/chunking";
import { HybridSearch } from "@/components/ai-stack/diagrams/hybrid-search";
import { GradientDescent } from "@/components/ai-stack/diagrams/gradient-descent";
import { NextToken } from "@/components/ai-stack/diagrams/next-token";
import { KvCache } from "@/components/ai-stack/diagrams/kv-cache";
import { PromptAnatomy } from "@/components/ai-stack/diagrams/prompt-anatomy";
import { MemoryLifecycle } from "@/components/ai-stack/diagrams/memory-lifecycle";
import { AgentLoop } from "@/components/ai-stack/diagrams/agent-loop";
import { InjectionPath } from "@/components/ai-stack/diagrams/injection-path";
import { RouterCache } from "@/components/ai-stack/diagrams/router-cache";
import { ImageTokens } from "@/components/ai-stack/diagrams/image-tokens";
import { LoraParams } from "@/components/ai-stack/diagrams/lora-params";
import { EvalCompare } from "@/components/ai-stack/diagrams/eval-compare";
import { TraceWaterfall } from "@/components/ai-stack/diagrams/trace-waterfall";
import { CanaryRollout } from "@/components/ai-stack/diagrams/canary-rollout";
import { QueueCapacity } from "@/components/ai-stack/diagrams/queue-capacity";
import { StreamEvents } from "@/components/ai-stack/diagrams/stream-events";
import { DataMap } from "@/components/ai-stack/diagrams/data-map";
import { ActionGate, AgentPattern, FineTuneOrNot, PromptFix, ReleaseCall, RouteRequest, SearchKind } from "@/components/ai-stack/diagrams/branch";
import { CacheQuadrant, HostingQuadrant, ScoringQuadrant } from "@/components/ai-stack/diagrams/quadrant";

/**
 * Diagrams by name, for chapter MDX: <Diagram name="embedding-space" />.
 * A chapter's prose lives in Postgres and names a diagram rather than
 * containing it, so the drawing is code (tested, typed, shared) and the
 * prose stays prose. Add a diagram here, then name it in the chapter.
 */
export const DIAGRAMS = {
  "rag-pipeline": RagPipeline,
  "embedding-space": EmbeddingSpace,
  chunking: Chunking,
  "hybrid-search": HybridSearch,
  "gradient-descent": GradientDescent,
  "next-token": NextToken,
  "kv-cache": KvCache,
  "prompt-anatomy": PromptAnatomy,
  "memory-lifecycle": MemoryLifecycle,
  "agent-loop": AgentLoop,
  "injection-path": InjectionPath,
  "router-cache": RouterCache,
  "image-tokens": ImageTokens,
  "lora-params": LoraParams,
  "eval-compare": EvalCompare,
  "trace-waterfall": TraceWaterfall,
  "canary-rollout": CanaryRollout,
  "queue-capacity": QueueCapacity,
  "stream-events": StreamEvents,
  "data-map": DataMap,
  "fine-tune-or-not": FineTuneOrNot,
  "route-request": RouteRequest,
  "cache-quadrant": CacheQuadrant,
  "scoring-quadrant": ScoringQuadrant,
  "prompt-fix": PromptFix,
  "search-kind": SearchKind,
  "agent-pattern": AgentPattern,
  "action-gate": ActionGate,
  "release-call": ReleaseCall,
  "hosting-quadrant": HostingQuadrant,
} as const;

export function Diagram({ name }: { name: string }) {
  const D = DIAGRAMS[name as keyof typeof DIAGRAMS];
  return D ? <D /> : null;
}
