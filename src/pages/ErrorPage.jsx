import { Link } from "react-router-dom";
import brokenCamper from "../assets/wanderspot-broken-glass.svg";

// I send the user here when the server gives an error
function ErrorPage() {
  return (
    <div className="message-page">
      <img src={brokenCamper} alt="" />
      <h1>Something went wrong</h1>
      <p>Our camper got a flat tire. Please try again in a moment.</p>
      <Link to="/" className="ws-btn">Back to the map</Link>
    </div>
  );
}

export default ErrorPage;
