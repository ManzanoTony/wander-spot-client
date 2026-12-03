import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// the styles Leaflet needs so the map and the pins look right
import "leaflet/dist/leaflet.css";

// the glass style of the whole app. It goes after the others, so it wins over them
import "./glass.css";

// the animations (page entrance, cards, pins, toasts...). Last, so nothing changes them
import "./animations.css";

import { BrowserRouter } from "react-router-dom";
import { AuthWrapper } from "./context/auth.context.jsx";
import { ToastWrapper } from "./context/toast.context.jsx";
import { ThemeWrapper } from "./context/theme.context.jsx";

// ThemeWrapper keeps the light or dark look of the whole app.
// AuthWrapper goes outside, so every page can know who is logged in.
// ToastWrapper lets every page show a small "Saved!" message
createRoot(document.getElementById("root")).render(
  <ThemeWrapper>
    <AuthWrapper>
      <ToastWrapper>
        {/* useTransitions false: the new page is drawn right away, so the page transitions in App.jsx
            can take the "after" picture (it's how React Router 6 worked) */}
        <BrowserRouter useTransitions={false}>
          <App />
        </BrowserRouter>
      </ToastWrapper>
    </AuthWrapper>
  </ThemeWrapper>
);
