export type ThemeId = "brutalist" | "minimal" | "midnight" | "paper";

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string]; // canvas, accent/safe, ink/border
}

export const DEFAULT_THEME: ThemeId = "brutalist";
export const THEME_STORAGE_KEY = "attendly_theme";

export const THEMES: ThemeOption[] = [
  {
    id: "brutalist",
    name: "Brutalist",
    description: "Sharp borders, hard shadows, bold ink",
    swatches: ["#F4F4F0", "#FDE047", "#000000"],
  },
  {
    id: "minimal",
    name: "Minimal SaaS",
    description: "Clean light cards & soft rounded edges",
    swatches: ["#F8FAFC", "#10B981", "#0F172A"],
  },
  {
    id: "midnight",
    name: "Midnight Dark",
    description: "High-contrast dark mode for night",
    swatches: ["#09090B", "#10B981", "#FAFAFA"],
  },
  {
    id: "paper",
    name: "Warm Paper",
    description: "Cream editorial paper & espresso ink",
    swatches: ["#FBF6EE", "#FDBA74", "#443627"],
  },
];

export function isValidTheme(value: unknown): value is ThemeId {
  return (
    value === "brutalist" ||
    value === "minimal" ||
    value === "midnight" ||
    value === "paper"
  );
}
