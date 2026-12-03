import "./App.css";
import { useEffect } from "react";
import { flushSync } from "react-dom";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";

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

  const location = useLocation();
  const navigate = useNavigate();

  // page transitions (View Transitions): when I click a link inside the app, the browser takes a
  // picture of the old page and blends it into the new one. Browsers without this (or with
  // "Reduce motion" on) just change the page like before
  useEffect(() => {
    const handleLinkClick = (e) => {
      // only a normal left click, no Cmd / Ctrl / Shift (those open new tabs)
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const link = e.target.closest ? e.target.closest("a[href]") : null;
      if (!link || link.target === "_blank") {
        return;
      }

      // only links of my app (same site), not mailto: or Google Maps.
      // Links to the same page (like "2 reviews", it only scrolls down) also stay normal
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) {
        return;
      }

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduceMotion) {
        return;
      }

      // I do the navigation myself inside the transition. flushSync makes React draw the new page
      // right away, so the browser can take the "after" picture
      e.preventDefault();
      const newPage = url.pathname + url.search + url.hash;
      try {
        document.startViewTransition(() => {
          flushSync(() => {
            navigate(newPage);
          });
        });
      } catch (error) {
        // if the browser can't do the transition, I just go to the page
        console.log(error);
        navigate(newPage);
      }
    };

    // "true" listens before the links react, so I can take over the click
    document.addEventListener("click", handleLinkClick, true);
    return () => {
      document.removeEventListener("click", handleLinkClick, true);
    };
  }, [navigate]);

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

  // every scroll bar of the app only shows while I scroll (the sand bar in glass.css).
  // "true" at the end listens to every box that scrolls (the page, the list, the filters...), not only the page
  useEffect(() => {
    const handleScroll = (e) => {
      // when the whole page scrolls, the bar belongs to the html element
      let element = e.target;
      if (element === document) {
        element = document.documentElement;
      }

      element.classList.add("is-scrolling");

      // the timer starts again on every scroll, so the bar hides 1 second after the scrolling stops.
      // I keep the timer on the element itself, so each box has its own
      clearTimeout(element.scrollTimer);
      element.scrollTimer = setTimeout(() => {
        element.classList.remove("is-scrolling");
      }, 1000);
    };

    document.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("scroll", handleScroll, true);
    };
  }, []);

  return (
    // app-layout keeps the footer at the bottom of the screen, even on short pages (style in glass.css)
    <div className="app-layout">
      {/* outside Routes, so it shows on every page */}
      <Navbar />

      {/* the page class gives some space around every page */}
      {/* the key makes React draw main again on every page, so the entrance animation plays each time */}
      <main className="page ws-page" key={location.pathname}>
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
