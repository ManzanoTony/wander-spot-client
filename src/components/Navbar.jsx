import { useContext } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import logoBadge from "../assets/logo-badge-glass.svg";
import ThemeToggle from "./ThemeToggle";
import { MapIcon, AddIcon, PinIcon, LoginIcon, SignupIcon, LogoutIcon } from "./NavIcons";

// menu on top of every page. The links change if I'm logged in or not.
// On big screens the tabs are glass pills, the same as in the BottomNav.
// On phones and iPad portrait CSS hides the tabs, they are in the BottomNav there.
// Only Log out stays up here, as a small pill next to the hello
function Navbar() {

  const navigate = useNavigate();

  const { loggedUser, setLoggedUser } = useContext(AuthContext);

  const handleLogout = () => {
    // I forget the user in the context and remove the token, so the service stops sending it
    setLoggedUser(null);
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      {/* my logo and the app name, both take me home */}
      <Link to="/" className="navbar-brand">
        <img src={logoBadge} alt="" />
        WanderSpot
      </Link>

      {/* the hello sits right next to the logo, the buttons are on the right */}
      {loggedUser && <span className="navbar-hello">Hi, {loggedUser.username}</span>}

      {/* the light / dark / automatic button, on every screen size */}
      <ThemeToggle />

      {/* "end" makes Map only active on the home page, not on every page that starts with "/" */}
      <NavLink to="/" end className="navbar-tab">
        <MapIcon />
        Map
      </NavLink>

      {/* only when nobody is logged in */}
      {!loggedUser && (
        <NavLink to="/login" className="navbar-tab">
          <LoginIcon />
          Log in
        </NavLink>
      )}
      {!loggedUser && (
        <NavLink to="/signup" className="navbar-tab">
          <SignupIcon />
          Sign up
        </NavLink>
      )}

      {/* only when I'm logged in. Add is coral, the main action of the app */}
      {loggedUser && (
        <NavLink to="/places/new" className="navbar-tab navbar-tab-add">
          <AddIcon />
          Add place
        </NavLink>
      )}
      {loggedUser && (
        <NavLink to="/my-places" className="navbar-tab">
          <PinIcon />
          My places
        </NavLink>
      )}

      {loggedUser && (
        <button className="navbar-tab navbar-logout" type="button" onClick={handleLogout}>
          <LogoutIcon />
          Log out
        </button>
      )}
    </nav>
  );
}

export default Navbar;
