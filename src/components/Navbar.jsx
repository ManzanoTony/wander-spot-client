import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import logoBadge from "../assets/logo-badge-glass.svg";

// menu on top of every page. The links change if I'm logged in or not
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

      {/* only when nobody is logged in */}
      {!loggedUser && <Link to="/login" className="ws-btn ws-btn--outline">Log in</Link>}
      {!loggedUser && <Link to="/signup" className="ws-btn">Sign up</Link>}

      {/* only when I'm logged in */}
      {/* the main action of the app, so it gets the coral button */}
      {loggedUser && <Link to="/places/new" className="ws-btn ws-btn--accent navbar-add">Add place</Link>}
      {loggedUser && <Link to="/my-places" className="ws-btn ws-btn--outline">My places</Link>}
      {/* on phones this hello is the only thing next to the logo, the buttons are in the BottomNav */}
      {loggedUser && <span className="navbar-hello">Hi, {loggedUser.username}</span>}
      {loggedUser && <button className="ws-btn ws-btn--outline" onClick={handleLogout}>Log out</button>}
    </nav>
  );
}

export default Navbar;
