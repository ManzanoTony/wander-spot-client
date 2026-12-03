import { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { MapIcon, AddIcon, PinIcon, LoginIcon, SignupIcon } from "./NavIcons";

// the menu at the bottom on phones and iPad portrait (CSS hides it on big screens).
// NavLink knows which page I'm on and gives that tab the class "active".
// Log out is not here, it's in the top bar next to "Hi, user" (I use it rarely)
// On the details page of a place it hides, that page has its own bar with Directions and Share.
// On About it hides too, there are the Back pill and the footer
function BottomNav() {

  const { loggedUser } = useContext(AuthContext);
  const location = useLocation();

  // a details page is /places/ + an id. /places/new and /places/:placeId/edit are forms, they keep the menu
  const isDetailsPage =
    location.pathname.startsWith("/places/") &&
    location.pathname !== "/places/new" &&
    !location.pathname.endsWith("/edit");

  // the About page has the Back pill and the footer, so it doesn't need the menu either
  const isAboutPage = location.pathname === "/about";

  if (isDetailsPage || isAboutPage) {
    return null;
  }

  // tapping the tab of the page I'm already on takes me back to the top, like in iPhone apps
  const handleTabClick = (tabPath) => {
    if (location.pathname === tabPath) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <nav className="bottom-nav" aria-label="Main menu">
      {/* "end" makes Map only active on the home page, not on every page that starts with "/" */}
      <NavLink to="/" end className="bottom-nav-tab" onClick={() => handleTabClick("/")}>
        <MapIcon />
        Map
      </NavLink>

      {/* only when nobody is logged in */}
      {!loggedUser && (
        <NavLink to="/login" className="bottom-nav-tab" onClick={() => handleTabClick("/login")}>
          <LoginIcon />
          Log in
        </NavLink>
      )}

      {!loggedUser && (
        <NavLink to="/signup" className="bottom-nav-tab" onClick={() => handleTabClick("/signup")}>
          <SignupIcon />
          Sign up
        </NavLink>
      )}

      {/* only when I'm logged in. Add is coral, the main action of the app */}
      {loggedUser && (
        <NavLink to="/places/new" className="bottom-nav-tab bottom-nav-add" onClick={() => handleTabClick("/places/new")}>
          <AddIcon />
          Add
        </NavLink>
      )}

      {loggedUser && (
        <NavLink to="/my-places" className="bottom-nav-tab" onClick={() => handleTabClick("/my-places")}>
          <PinIcon />
          My places
        </NavLink>
      )}
    </nav>
  );
}

export default BottomNav;
