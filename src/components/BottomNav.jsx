import { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { MapIcon, AddIcon, PinIcon, LoginIcon, SignupIcon } from "./NavIcons";

// the menu at the bottom on phones and iPad portrait (CSS hides it on big screens).
// NavLink knows which page I'm on and gives that tab the class "active".
// Log out is not here, it's in the top bar next to "Hi, user" (I use it rarely)
// On the details page of a place it hides, that page has its own bar with Directions and Share
function BottomNav() {

  const { loggedUser } = useContext(AuthContext);
  const location = useLocation();

  // a details page is /places/ + an id. /places/new and /places/:placeId/edit are forms, they keep the menu
  const isDetailsPage =
    location.pathname.startsWith("/places/") &&
    location.pathname !== "/places/new" &&
    !location.pathname.endsWith("/edit");

  if (isDetailsPage) {
    return null;
  }

  return (
    <nav className="bottom-nav" aria-label="Main menu">
      {/* "end" makes Map only active on the home page, not on every page that starts with "/" */}
      <NavLink to="/" end className="bottom-nav-tab">
        <MapIcon />
        Map
      </NavLink>

      {/* only when nobody is logged in */}
      {!loggedUser && (
        <NavLink to="/login" className="bottom-nav-tab">
          <LoginIcon />
          Log in
        </NavLink>
      )}

      {!loggedUser && (
        <NavLink to="/signup" className="bottom-nav-tab">
          <SignupIcon />
          Sign up
        </NavLink>
      )}

      {/* only when I'm logged in. Add is coral, the main action of the app */}
      {loggedUser && (
        <NavLink to="/places/new" className="bottom-nav-tab bottom-nav-add">
          <AddIcon />
          Add
        </NavLink>
      )}

      {loggedUser && (
        <NavLink to="/my-places" className="bottom-nav-tab">
          <PinIcon />
          My places
        </NavLink>
      )}
    </nav>
  );
}

export default BottomNav;
