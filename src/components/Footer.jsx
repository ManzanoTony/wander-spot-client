import { Link, NavLink, useLocation } from "react-router-dom";
import logoBadge from "../assets/logo-badge-glass.svg";
import { InfoIcon, MailIcon } from "./NavIcons";

// the end of every page: logo, About, Contact and the map credits.
// The email is a test address for now (.example addresses never reach anybody)
const contactEmail = "hello@wanderspot.example";

function Footer() {

  // on the home page the map fills the whole screen, so there is no footer there
  // (the place list has its own small About and Contact links)
  const location = useLocation();
  if (location.pathname === "/") {
    return null;
  }

  return (
    <footer className="footer">
      <Link to="/" className="footer-brand">
        <img src={logoBadge} alt="" />
        WanderSpot
      </Link>

      {/* OpenStreetMap and Esri ask to always show their credit. Big screens: next to the logo.
          Phones: CSS moves it just under the bar */}
      <p className="footer-credits">Maps © MapTiler © OpenStreetMap contributors · Backup maps © Esri</p>

      {/* the same glass pills as the menus. NavLink makes About turquoise when I'm on the About page.
          On phones only the icons show (the words are in pill-text), so everything fits in one line */}
      <nav className="footer-links" aria-label="More">
        <NavLink to="/about" className="pill-link" aria-label="About">
          <InfoIcon />
          <span className="pill-text">About</span>
        </NavLink>
        <a href={"mailto:" + contactEmail} className="pill-link" aria-label="Contact">
          <MailIcon />
          <span className="pill-text">Contact</span>
        </a>
      </nav>
    </footer>
  );
}

export default Footer;
