import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

// Everyone starts in dark; a visitor's own choice from the nav switch is remembered.
const DEFAULT_THEME = "dark";

function readSavedTheme() {
  try {
    const theme = window.localStorage.getItem("theme");
    return theme === "light" || theme === "dark" ? theme : null;
  } catch {
    return null;
  }
}

export function ThemeProvider({ children }) {
  const [savedTheme, setSavedTheme] = useState(readSavedTheme);
  const theme = savedTheme ?? DEFAULT_THEME;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "light" ? "#ffffff" : "#000000",
    );

    if (savedTheme) {
      try {
        window.localStorage.setItem("theme", savedTheme);
      } catch {
        // The selected theme still applies for this page view if storage is blocked.
      }
    }
  }, [savedTheme, theme]);

  const toggleTheme = () => setSavedTheme(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
}
