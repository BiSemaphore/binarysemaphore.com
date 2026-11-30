import type { LayerId } from "@/lib/ai-stack";
import type { Tone } from "@/components/desk/tones";

/** Each layer of the stack is cut from its own paper, the same on every page. */
export const LAYER_TONE: Record<LayerId, Tone> = {
  application: "mist",
  agents: "lavender",
  intelligence: "sage",
  model: "pear",
  foundations: "paper",
  engineering: "sticky",
};
