import { useContext } from "react";
import { AuthContext } from "../context/auth.context";
import { Navigate } from "react-router-dom";

// the opposite of OnlyPrivate: pages inside this component can only be seen when nobody is logged in (login and signup)
function NotLogged(props) {

  const { loggedUser } = useContext(AuthContext);

  if (loggedUser) {
    return <Navigate to="/" />; // already logged in, so I send them to the home page
  } else {
    return props.children; // show the page
  }
}

export default NotLogged;
