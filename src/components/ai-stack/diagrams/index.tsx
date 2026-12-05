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
} as const;

export function Diagram({ name }: { name: string }) {
  const D = DIAGRAMS[name as keyof typeof DIAGRAMS];
  return D ? <D /> : null;
}
