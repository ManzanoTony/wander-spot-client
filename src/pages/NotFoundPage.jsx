import { Link } from "react-router-dom";
import brokenCamper from "../assets/wanderspot-broken-glass.svg";

// this shows when the URL does not match any page
function NotFoundPage() {
  return (
    <div className="message-page">
      <img src={brokenCamper} alt="" />
      <h1>Page not found</h1>
      <p>Looks like this spot isn't on our map. Maybe the link is wrong or the place was deleted.</p>
      <Link to="/" className="ws-btn">Back to the map</Link>
    </div>
  );
}

export default NotFoundPage;
