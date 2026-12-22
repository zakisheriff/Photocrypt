export type Strength = "light" | "balanced" | "strong";

export const DEFAULT_STRENGTH: Strength = "balanced";

/** `limit` is the most any color value may change, out of 255. Smooth areas get a fifth. */
export const STRENGTHS: Record<
  Strength,
  { label: string; description: string; limit: number }
> = {
  light: { label: "Light", description: "Hardest to notice, least protection", limit: 5 },
  balanced: { label: "Balanced", description: "Very hard to notice", limit: 8 },
  strong: { label: "Strong", description: "Slight texture up close, most protection", limit: 14 },
};

export const STRENGTH_ORDER: Strength[] = ["light", "balanced", "strong"];
