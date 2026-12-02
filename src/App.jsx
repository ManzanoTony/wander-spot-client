import "./App.css";
import { useEffect } from "react";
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
import AboutPage from "./pages/AboutPage";

// components
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import Footer from "./components/Footer";
import OnlyPrivate from "./components/OnlyPrivate";
import NotLogged from "./components/NotLogged";

function App() {

  // drag and drop rules for the whole app, so nothing makes people leave the app by accident
  useEffect(() => {
    // isInside checks if the place where the drag is (e.target) is inside something.
    // Dragged text is not an element and has no closest(), so then the answer is no
    const isInside = (target, selector) => {
      return target.closest !== undefined && target.closest(selector) !== null;
    };

    // 1. a photo dropped outside the photo box would open in the tab and leave the app.
    //    Outside the box I cancel it and show the "not allowed" cursor
    const handleDragOver = (e) => {
      if (!isInside(e.target, ".photo-drop")) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "none";
      }
    };

    const handleDrop = (e) => {
      if (!isInside(e.target, ".photo-drop")) {
        e.preventDefault();
      }
    };

    // 2. photos, logos and cards can't be dragged around, so no ghost copy follows the mouse.
    //    People can still save the photos (right click or long press), this is only so the app feels right
    const handleDragStart = (e) => {
      if (isInside(e.target, "img, a")) {
        e.preventDefault();
      }
    };

    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("drop", handleDrop);
    document.addEventListener("dragstart", handleDragStart);

    // I take the listeners off again if App ever closes
    return () => {
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("drop", handleDrop);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  return (
    // app-layout keeps the footer at the bottom of the screen, even on short pages (style in glass.css)
    <div className="app-layout">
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

        {/* about us, public */}
        <Route path="/about" element={<AboutPage />} />

        {/* errors */}
        <Route path="/error" element={<ErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </main>

      {/* logo, About, Contact and map credits at the end of every page (not on the home map) */}
      <Footer />

      {/* the menu at the bottom on phones and iPad portrait, CSS hides it on big screens */}
      <BottomNav />
    </div>
  );
}

export default App;
