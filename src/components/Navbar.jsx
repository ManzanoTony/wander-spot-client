import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";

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
    <nav>
      <Link to="/">WanderSpot</Link>

      {/* only when nobody is logged in */}
      {!loggedUser && <Link to="/login">Log in</Link>}
      {!loggedUser && <Link to="/signup">Sign up</Link>}

      {/* only when I'm logged in */}
      {loggedUser && <Link to="/places/new">Add place</Link>}
      {loggedUser && <Link to="/my-places">My places</Link>}
      {loggedUser && <span>Hi, {loggedUser.username}</span>}
      {loggedUser && <button onClick={handleLogout}>Log out</button>}
    </nav>
  );
}

export default Navbar;
