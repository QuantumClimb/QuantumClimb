import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Theme = "dark" | "light";

/** A manual switch is remembered here until the next automatic change. Also read by index.html. */
export const THEME_STORAGE_KEY = "theme-choice";

/** Visitors see light by day and dark from 6 pm to 6 am, in their own local time. */
const DAY_STARTS = 6;
const NIGHT_STARTS = 18;

const THEME_COLOR: Record<Theme, string> = {
  dark: "#0a0a0a",
  light: "#ffffff",
};

function themeByClock(now = new Date()): Theme {
  return now.getHours() >= NIGHT_STARTS || now.getHours() < DAY_STARTS ? "dark" : "light";
}

function nextChange(now = new Date()): number {
  const next = new Date(now);
  const hour = now.getHours();
  if (hour >= NIGHT_STARTS) next.setDate(next.getDate() + 1);
  next.setHours(hour >= DAY_STARTS && hour < NIGHT_STARTS ? NIGHT_STARTS : DAY_STARTS, 0, 0, 0);
  return next.getTime();
}

function currentTheme(): Theme {
  try {
    const choice = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY) ?? "null");
    if ((choice?.theme === "dark" || choice?.theme === "light") && Date.now() < choice.until) return choice.theme;
  } catch {
    /* localStorage unavailable (private mode etc.) or an unreadable value */
  }
  return themeByClock();
}

function applyTheme(theme: Theme, animate: boolean) {
  const root = document.documentElement;

  if (animate) {
    // Short, scoped colour transition that is removed again right after the swap.
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 260);
  }

  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  root.style.backgroundColor = THEME_COLOR[theme];
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[theme]);
}

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const applied = useRef(false);

  // No animation on first mount, to avoid a flash.
  useEffect(() => {
    applyTheme(theme, applied.current);
    applied.current = true;
  }, [theme]);

  // Follow the clock while the page stays open, and switches made in other tabs.
  useEffect(() => {
    const refresh = () => setTheme(currentTheme());
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener("storage", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ theme: next, until: nextChange() }));
    } catch {
      /* ignore persistence failures */
    }
    setTheme(next);
  }, [theme]);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
