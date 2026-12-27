/** `font` è il carattere dei titoli, `chrome` il colore della barra del telefono. */
export const THEMES = [
  { id: "steampunk", label: "Steampunk", font: "Sancreek", chrome: "#1a0f0a" },
  { id: "fantasy", label: "Fantasy", font: "Uncial Antiqua", chrome: "#17483c" },
  { id: "scifi", label: "Sci-fi", font: "Michroma", chrome: "#ffffff" },
  { id: "anime", label: "Anime", font: "Dela Gothic One", chrome: "#ffffff" },
] as const;

export type Theme = (typeof THEMES)[number]["id"];
export const THEME_COOKIE = "stile";

/** Lo stile salvato, oppure quello di partenza se manca o non esiste più. */
export const parseTheme = (value: string | undefined): Theme =>
  THEMES.find((theme) => theme.id === value)?.id ?? "steampunk";
export const themeInfo = (theme: Theme) => THEMES.find((t) => t.id === theme)!;
