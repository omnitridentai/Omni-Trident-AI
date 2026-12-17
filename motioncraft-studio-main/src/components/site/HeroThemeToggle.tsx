import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/** The supplied site's lower sections retain their original palette. */
export function HeroThemeToggle() {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    setTheme(document.documentElement.dataset["heroTheme"] || "dark");
  }, []);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset["heroTheme"] = next;
    try {
      localStorage.setItem("ota-hero-theme", next);
    } catch {
      /* Storage is optional. */
    }
    window.dispatchEvent(new Event("hero-theme-change"));
  }
  return (
    <button
      type="button"
      className="ota-theme-toggle"
      onClick={toggle}
      aria-label={`Switch hero to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch hero to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
