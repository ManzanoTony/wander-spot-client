import { Link } from "react-router-dom";
import aboutPhoto from "../assets/about-us.jpg";

// who we are and why we made WanderSpot. Public, no login needed.
// The email is a test address for now (.example addresses never reach anybody)
const contactEmail = "hello@wanderspot.example";

function AboutPage() {
  return (
    <div className="about-page">
      {/* the photo is a copy inside the app, so it can't disappear from Cloudinary */}
      <img className="about-photo" src={aboutPhoto} alt="One of us with our dog, by a lake with hills behind" />

      <div className="about-text">
        <h1>About WanderSpot</h1>

        <section className="about-card">
          <h2>Who we are</h2>
          <p>
            We're two travelers and a very happy dog, exploring Spain in our camper. Our favorite days end at
            a quiet beach, a lake nobody talks about, or a viewpoint where the sunset feels like it's just for us.
          </p>
        </section>

        <section className="about-card">
          <h2>Why we made it</h2>
          <p>
            On the road we kept finding wonderful spots, and then forgetting where they were. Apps like
            Park4Night helped us find places, but we wanted our own map: the beaches where our dog is welcome,
            the spots where we slept well, and the places we still dream about.
          </p>
        </section>

        <section className="about-card">
          <h2>What WanderSpot is</h2>
          <p>
            WanderSpot is our map of happy places. Pin a spot, add photos, mark it as "been there" or
            "want to go", and leave a review so you remember why you loved it. Anyone can look around.
            Log in to pin your own places.
          </p>
        </section>

        <section className="about-card">
          <h2>Say hello</h2>
          <p>Found a bug or a great spot we should visit? Write to us.</p>
          {/* mailto opens the email app with our address already filled in */}
          <div className="about-buttons">
            <a className="ws-btn ws-btn--accent" href={"mailto:" + contactEmail}>
              Email us
            </a>
            <Link className="ws-btn ws-btn--outline" to="/">
              Back to the map
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AboutPage;
