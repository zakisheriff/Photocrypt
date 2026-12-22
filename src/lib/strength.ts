export type Strength = "light" | "balanced" | "strong";

export const DEFAULT_STRENGTH: Strength = "balanced";

/** `limit` is the most any color value may change, out of 255. */
export const STRENGTHS: Record<
  Strength,
  { label: string; description: string; limit: number }
> = {
  light: { label: "Light", description: "Hardest to notice, least protection", limit: 4 },
  balanced: { label: "Balanced", description: "Faint texture up close", limit: 6 },
  strong: { label: "Strong", description: "Visible texture, most protection", limit: 10 },
};

export const STRENGTH_ORDER: Strength[] = ["light", "balanced", "strong"];
