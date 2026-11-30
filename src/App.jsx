import "./App.css";
import { Routes, Route } from "react-router-dom";

// pages
import HomePage from "./pages/HomePage";
import PlaceDetailsPage from "./pages/PlaceDetailsPage";
import AddPlacePage from "./pages/AddPlacePage";
import EditPlacePage from "./pages/EditPlacePage";
import MyPlacesPage from "./pages/MyPlacesPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ErrorPage from "./pages/ErrorPage";
import NotFoundPage from "./pages/NotFoundPage";

// components
import Navbar from "./components/Navbar";
import OnlyPrivate from "./components/OnlyPrivate";
import NotLogged from "./components/NotLogged";

function App() {
  return (
    <div>
      {/* outside Routes, so it shows on every page */}
      <Navbar />

      {/* the page class gives some space around every page */}
      <main className="page">
      <Routes>
        <Route path="/" element={<HomePage />} />

        {/* places */}
        <Route path="/places/new" element={<OnlyPrivate><AddPlacePage /></OnlyPrivate>} />
        <Route path="/places/:placeId" element={<PlaceDetailsPage />} />
        {/* OnlyPrivate checks I'm logged in. The page and the backend check the place is mine */}
        <Route path="/places/:placeId/edit" element={<OnlyPrivate><EditPlacePage /></OnlyPrivate>} />
        <Route path="/my-places" element={<OnlyPrivate><MyPlacesPage /></OnlyPrivate>} />

        {/* auth */}
        <Route path="/signup" element={<NotLogged><Signup /></NotLogged>} />
        <Route path="/login" element={<NotLogged><Login /></NotLogged>} />

        {/* errors */}
        <Route path="/error" element={<ErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </main>
    </div>
  );
}

export default App;
