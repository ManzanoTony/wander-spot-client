import { useContext } from "react";
import { AuthContext } from "../context/auth.context";
import { Navigate } from "react-router-dom";

// pages inside this component can only be seen by logged in users
function OnlyPrivate(props) {

  const { loggedUser } = useContext(AuthContext);

  if (loggedUser) {
    return props.children; // show the page
  } else {
    return <Navigate to="/login" />; // not logged in, so I send them to login
  }
}

export default OnlyPrivate;
