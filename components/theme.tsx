"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { THEMES, THEME_COOKIE, parseTheme, themeInfo, type Theme } from "@/lib/themes";

const ThemeContext = createContext<{ theme: Theme; choose: (theme: Theme) => void } | null>(null);

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme va usato dentro ThemeProvider");
  return value;
}

export function ThemeProvider({ initial, children }: { initial: Theme; children: ReactNode }) {
  const [theme, setTheme] = useState(initial);
  const choose = (next: Theme) => {
    // Il cookie fa arrivare la pagina già nello stile giusto alla visita successiva.
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeInfo(next).chrome);
    setTheme(next);
  };
  return <ThemeContext value={{ theme, choose }}>{children}</ThemeContext>;
}

export function ThemePicker() {
  const { theme, choose } = useTheme();
  return (
    <label className="style-picker">
      <span>Stile</span>
      <select value={theme} onChange={(e) => choose(parseTheme(e.target.value))}>
        {THEMES.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
    </label>
  );
}
