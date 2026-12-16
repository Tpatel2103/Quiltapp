import { useState } from "react";
import { getTheme, saveTheme } from "../../utils/theme.js";
import "./ThemeToggle.css";

function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme);
  const isDark = theme === "dark";

  function toggle() {
    const next = isDark ? "light" : "dark";
    saveTheme(next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={isDark}
      title={isDark ? "Dark mode is on" : "Dark mode is off"}
      onClick={toggle}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {isDark ? "●" : "○"}
      </span>
      <span className="theme-toggle-text">Dark mode</span>
    </button>
  );
}

ThemeToggle.propTypes = {};

export default ThemeToggle;
