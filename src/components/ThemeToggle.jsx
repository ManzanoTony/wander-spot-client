import { useContext } from "react";
import { ThemeContext } from "../context/theme.context";

// the round button in the top bar: the moon switches to dark, the sun back to light
function ThemeToggle() {

  const { theme, setTheme } = useContext(ThemeContext);

  const handleClick = () => {
    if (theme === "light") {
      setTheme("dark");
    } else {
      setTheme("light");
    }
  };

  // the words for screen readers and for the little box when the mouse is over it
  let label = "Switch to dark mode";
  if (theme === "dark") {
    label = "Switch to light mode";
  }

  return (
    <button className="theme-toggle" type="button" onClick={handleClick} aria-label={label} title={label}>
      {/* in light mode the moon shows (tap for dark), in dark mode the sun (tap for light) */}
      {theme === "light" && (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 14.5 A8 8 0 1 1 9.5 4 A6.5 6.5 0 0 0 20 14.5 Z" />
        </svg>
      )}

      {theme === "dark" && (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2 L12 4 M12 20 L12 22 M2 12 L4 12 M20 12 L22 12 M4.9 4.9 L6.3 6.3 M17.7 17.7 L19.1 19.1 M4.9 19.1 L6.3 17.7 M17.7 6.3 L19.1 4.9" />
        </svg>
      )}
    </button>
  );
}

export default ThemeToggle;
