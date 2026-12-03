import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import service from "../../services/index.services";
import signupSceneImg from "../../assets/signup-scene.svg";

// signup form
function Signup() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const handleEmailChange = (e) => setEmail(e.target.value);
  const handleUsernameChange = (e) => setUsername(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);

  const handleSignup = async (e) => {
    e.preventDefault();

    const body = {
      email,
      username,
      password,
    };

    try {
      // I send the new user to the backend. It checks everything and saves the user with the password hashed
      await service.post("/auth/signup", body);

      // the user is created, now they need to log in
      navigate("/login");
    } catch (error) {
      console.log(error);
      // 400 means something the user can fix (email taken, weak password...), so I show the backend message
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
        <h1>Sign up</h1>

        <form onSubmit={handleSignup}>
          <label htmlFor="signup-email">Email:</label>
          <input
            id="signup-email"
            autoComplete="email"
            className="ws-input"
            type="email"
            name="email"
            required
            value={email}
            onChange={handleEmailChange}
          />

          <label htmlFor="signup-username">Username:</label>
          <input
            id="signup-username"
            autoComplete="username"
            className="ws-input"
            type="text"
            name="username"
            required
            minLength={3}
            maxLength={20}
            value={username}
            onChange={handleUsernameChange}
          />

          <label htmlFor="signup-password">Password:</label>
          <input
            id="signup-password"
            autoComplete="new-password"
            className="ws-input"
            type="password"
            name="password"
            required
            minLength={6}
            maxLength={20}
            value={password}
            onChange={handlePasswordChange}
          />

          <button className="ws-btn" type="submit">Sign up</button>

          {errorMessage && <p className="ws-error-text">{errorMessage}</p>}
        </form>

        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
