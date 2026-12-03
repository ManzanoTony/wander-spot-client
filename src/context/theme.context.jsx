import { createContext, useEffect, useState } from "react";

// the light or dark look of the whole app.
// themeChoice is what the user picked: "auto" (follows the phone or computer), "light" or "dark".
// theme is what really shows now: "light" or "dark" (the map uses it for its dark tiles)
const ThemeContext = createContext();

function ThemeWrapper(props) {

  // the choice is remembered in the browser. The first time it's "auto"
  const [themeChoice, setThemeChoice] = useState(localStorage.getItem("themeChoice") || "auto");
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "light");

  useEffect(() => {
    // this tells me if the phone or computer is in dark mode right now
    const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      let newTheme = themeChoice;
      if (themeChoice === "auto") {
        newTheme = darkMedia.matches ? "dark" : "light";
      }
      // the CSS reads data-theme on the html element (index.css and glass.css)
      document.documentElement.dataset.theme = newTheme;
      setTheme(newTheme);
    };

    applyTheme();
    localStorage.setItem("themeChoice", themeChoice);

    // on "auto" the app changes by itself when the phone switches to dark mode at night
    darkMedia.addEventListener("change", applyTheme);

    return () => {
      darkMedia.removeEventListener("change", applyTheme);
    };
  }, [themeChoice]);

  const passedContext = {
    themeChoice,
    setThemeChoice,
    theme,
  };

  return (
    <ThemeContext.Provider value={passedContext}>
      {props.children}
    </ThemeContext.Provider>
  );
}

export { ThemeContext, ThemeWrapper };
