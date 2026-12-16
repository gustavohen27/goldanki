"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type ThemePreference = "system" | "light" | "dark";
type ThemeContextValue = { theme: ThemePreference; setTheme: (theme: ThemePreference) => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(() => {
    if (typeof document !== "undefined") {
      const preference = document.documentElement.dataset.themePreference;
      if (preference === "system" || preference === "light" || preference === "dark") return preference;
    }
    return "system";
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("goldanki-theme");
      if (saved === "system" || saved === "light" || saved === "dark") setThemeState(saved);
    } catch { /* Keep the system default when storage is unavailable. */ }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      root.dataset.theme = theme === "system" ? (media.matches ? "dark" : "light") : theme;
      root.dataset.themePreference = theme;
    };
    apply();
    if (theme === "system") media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  const value = useMemo(() => ({
    theme,
    setTheme: (next: ThemePreference) => {
      setThemeState(next);
      try { window.localStorage.setItem("goldanki-theme", next); } catch { /* Keep the preference for this session. */ }
    },
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemePreference() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useThemePreference must be used inside ThemeProvider");
  return context;
}
