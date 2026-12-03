import { createContext, useEffect, useState } from "react";

// the light or dark look of the whole app: "light" (the start) or "dark".
// The choice is remembered in the browser, so the app opens the same way next time
const ThemeContext = createContext();

function ThemeWrapper(props) {

  // only "dark" is kept as dark, anything else (also an old "auto") starts light
  let startTheme = "light";
  if (localStorage.getItem("themeChoice") === "dark") {
    startTheme = "dark";
  }
  const [theme, setTheme] = useState(startTheme);

  // every time the theme changes, the CSS gets it (data-theme on the html element) and I remember it
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("themeChoice", theme);
  }, [theme]);

  const passedContext = {
    theme,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={passedContext}>
      {props.children}
    </ThemeContext.Provider>
  );
}

export { ThemeContext, ThemeWrapper };
