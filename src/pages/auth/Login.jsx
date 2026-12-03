import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import service from "../../services/index.services";
import signupSceneImg from "../../assets/signup-scene.svg";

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
    // on big screens the drawing goes next to the form, on phones it's a small banner on top
    <div className="auth-page">
      <img className="auth-art" src={signupSceneImg} alt="" />

      <div className="auth-card">
        <h1>Log in</h1>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-email">Email:</label>
          <input
            id="login-email"
            autoComplete="email"
            className="ws-input"
            type="email"
            name="email"
            required
            value={email}
            onChange={handleEmailChange}
          />

          <label htmlFor="login-password">Password:</label>
          <input
            id="login-password"
            autoComplete="current-password"
            className="ws-input"
            type="password"
            name="password"
            required
            value={password}
            onChange={handlePasswordChange}
          />

          <button className="ws-btn" type="submit">Log in</button>

          {errorMessage && <p className="ws-error-text">{errorMessage}</p>}
        </form>

        <p>
          No account yet? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
