import { useEffect } from "react";
import aboutPhoto from "../assets/about-us.jpg";
import BackButton from "../components/BackButton";

// who we are and why we made WanderSpot. Public, no login needed.
// To write to us there is the Contact button in the footer
function AboutPage() {

  // the page keeps the scroll of the page before, so I go back to the top (the photo) when it opens.
  // "instant" so it jumps there and doesn't slide down the whole text
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="about-wrapper">
      <BackButton />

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
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
