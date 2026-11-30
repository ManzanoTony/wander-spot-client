import { createContext, useEffect, useState } from "react";
import service from "../services/index.services";
import Loader from "../components/Loader";

const AuthContext = createContext();

function AuthWrapper(props) {

  const [loggedUser, setLoggedUser] = useState(null);


  const [isAuthenticating, setIsAuthenticating] = useState(true);

  const authenticateUser = async () => {
  // this function will find the token in localstorage, send it to the backend for decrypting, receive the payload and store the payload in the global state.
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      setLoggedUser(null);
      setIsAuthenticating(false);
      return; // if there is no token, don't call the backend
    }

    try {
      // the service adds the token to the request by itself
      const response = await service.get("/auth/verify");

      console.log("token valid", response.data);

      setLoggedUser(response.data);
      setIsAuthenticating(false);
    } catch (error) {
      // the token is wrong or expired (after 7 days), so nobody is logged in
      console.log("token not valid", error);
      setLoggedUser(null);
      setIsAuthenticating(false);
    }
  };

  const passedContext = {
    loggedUser,
    setLoggedUser,
    authenticateUser,
  };

 
  useEffect(() => {
    authenticateUser();
  }, []);

  if (isAuthenticating) {
    return <Loader />;
  }

  return (
    <AuthContext.Provider value={passedContext}>
      {props.children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthWrapper };
