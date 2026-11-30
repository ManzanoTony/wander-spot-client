import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import service from "../../services/index.services";

// login form
function Login() {

  const navigate = useNavigate();

  const { setLoggedUser } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const handleEmailChange = (e) => setEmail(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);

  const handleLogin = async (e) => {
    e.preventDefault();

    const body = {
      email,
      password,
    };

    try {
      // the backend checks the email and password and sends back the token and the user info
      const response = await service.post("/auth/login", body);

      //* I keep the user info in the context, so the whole app knows who is logged in
      setLoggedUser(response.data.payload);

      //* I keep the token in localStorage, so the service can send it and I stay logged in after a refresh
      localStorage.setItem("authToken", response.data.authToken);

      navigate("/");
    } catch (error) {
      console.log(error);
      // 400 means wrong email or password, so I show the backend message
      if (error.response && error.response.status === 400) {
        setErrorMessage(error.response.data.message);
      } else {
        navigate("/error");
      }
    }
  };

  return (
    <div>
      <h1>Log in</h1>

      <form onSubmit={handleLogin}>
        <label>Email:</label>
        <input
          type="email"
          name="email"
          value={email}
          onChange={handleEmailChange}
        />

        <br />

        <label>Password:</label>
        <input
          type="password"
          name="password"
          value={password}
          onChange={handlePasswordChange}
        />

        <br />

        <button type="submit">Log in</button>

        {errorMessage && <p>{errorMessage}</p>}
      </form>

      <p>
        No account yet? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
}

export default Login;
