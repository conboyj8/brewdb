import type { RoastLevel } from "@/generated/prisma/enums";

/** Background utility for each roast level's swatch, from the roast scale tokens. */
export const roastBackground: Record<RoastLevel, string> = {
  LIGHT: "bg-roast-light",
  MEDIUM_LIGHT: "bg-roast-medium-light",
  MEDIUM: "bg-roast-medium",
  MEDIUM_DARK: "bg-roast-medium-dark",
  DARK: "bg-roast-dark",
};
