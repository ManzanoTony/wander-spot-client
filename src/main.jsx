import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// the styles Leaflet needs so the map and the pins look right
import "leaflet/dist/leaflet.css";

// the glass style for the home page. It goes last, so it wins over the other styles
import "./glass.css";

import { BrowserRouter } from "react-router-dom";
import { AuthWrapper } from "./context/auth.context.jsx";

import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// with Vite the default pin images don't load, so I tell Leaflet where they are
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// AuthWrapper goes outside, so every page can know who is logged in
createRoot(document.getElementById("root")).render(
  <AuthWrapper>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </AuthWrapper>
);
