import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../lib/theme";

/** The visitor's local time. */
function Clock({ className }: Readonly<{ className: string }>) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <time dateTime={now.toISOString()} className={`font-mono text-xs tabular-nums text-zinc-400 ${className}`}>
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}

export function ThemeToggle({ clockClassName = "" }: Readonly<{ clockClassName?: string }>) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  const knob = (active: boolean) => `flex h-6 w-6 items-center justify-center rounded-full ${active ? "bg-purple-600 text-[#fff]" : "text-zinc-500"}`;

  return (
    <div className="flex items-center gap-2">
      <Clock className={clockClassName} />
      <button type="button" onClick={toggleTheme} aria-label={label} title={label} className="flex items-center gap-0.5 rounded-full border border-white/15 p-0.5 cursor-pointer">
        <span className={knob(theme === "light")}>
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className={knob(theme === "dark")}>
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}
