"use client";

import { RagPipeline } from "@/components/ai-stack/diagrams/rag-pipeline";
import { EmbeddingSpace } from "@/components/ai-stack/diagrams/embedding-space";
import { Chunking } from "@/components/ai-stack/diagrams/chunking";
import { HybridSearch } from "@/components/ai-stack/diagrams/hybrid-search";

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
} as const;

export function Diagram({ name }: { name: string }) {
  const D = DIAGRAMS[name as keyof typeof DIAGRAMS];
  return D ? <D /> : null;
}
