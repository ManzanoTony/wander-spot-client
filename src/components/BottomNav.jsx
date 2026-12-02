import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { MapIcon, AddIcon, PinIcon, LoginIcon, SignupIcon, LogoutIcon } from "./NavIcons";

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

      {loggedUser && (
        <button className="bottom-nav-tab" type="button" onClick={handleLogout}>
          <LogoutIcon />
          Log out
        </button>
      )}
    </nav>
  );
}

export default BottomNav;
