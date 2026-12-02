import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";

// the menu at the bottom on phones and iPad portrait (CSS hides it on big screens).
// NavLink knows which page I'm on and gives that tab the class "active"
function BottomNav() {

  const navigate = useNavigate();

  const { loggedUser, setLoggedUser } = useContext(AuthContext);

  // the same log out as in the Navbar
  const handleLogout = () => {
    setLoggedUser(null);
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  return (
    <nav className="bottom-nav" aria-label="Main menu">
      {/* "end" makes Map only active on the home page, not on every page that starts with "/" */}
      <NavLink to="/" end className="bottom-nav-tab">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 6 L9 4 L15 6 L21 4 L21 18 L15 20 L9 18 L3 20 Z" />
          <path d="M9 4 L9 18 M15 6 L15 20" />
        </svg>
        Map
      </NavLink>

      {/* only when nobody is logged in */}
      {!loggedUser && (
        <NavLink to="/login" className="bottom-nav-tab">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 4 L19 4 L19 20 L14 20" />
            <path d="M4 12 L14 12 M10 8 L14 12 L10 16" />
          </svg>
          Log in
        </NavLink>
      )}

      {!loggedUser && (
        <NavLink to="/signup" className="bottom-nav-tab">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="10" cy="8" r="4" />
            <path d="M3 20 C3 15 17 15 17 20" />
            <path d="M19 8 L19 14 M16 11 L22 11" />
          </svg>
          Sign up
        </NavLink>
      )}

      {/* only when I'm logged in. Add is coral, the main action of the app */}
      {loggedUser && (
        <NavLink to="/places/new" className="bottom-nav-tab bottom-nav-add">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6"
            strokeLinecap="round" aria-hidden="true">
            <path d="M12 5 L12 19 M5 12 L19 12" />
          </svg>
          Add
        </NavLink>
      )}

      {loggedUser && (
        <NavLink to="/my-places" className="bottom-nav-tab">
          {/* a small copy of my map pin (same shape as in PlaceMap.jsx): coral, white edge, white dot */}
          <svg className="bottom-nav-pin" viewBox="415 64 74 100" aria-hidden="true">
            <path d="M452 160 C438 140 420 124 420 100 A32 32 0 1 1 484 100 C484 124 466 140 452 160 Z"
              fill="#E5694A" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round" />
            <circle cx="452" cy="99" r="12" fill="#FFFFFF" />
          </svg>
          My places
        </NavLink>
      )}

      {loggedUser && (
        <button className="bottom-nav-tab" type="button" onClick={handleLogout}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 4 L5 4 L5 20 L10 20" />
            <path d="M20 12 L10 12 M16 8 L20 12 L16 16" />
          </svg>
          Log out
        </button>
      )}
    </nav>
  );
}

export default BottomNav;
