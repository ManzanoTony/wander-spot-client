import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import placeholderImg from "../assets/place-placeholder-glass.svg";
import photoSize from "../utils/photoSize";
import { PinIcon } from "./NavIcons";

// one place in the list. The whole card is a link to its details
function PlaceCard(props) {

  const { place } = props;

  const { loggedUser } = useContext(AuthContext);

  // "been there" or "want to go" is only for the person who added the place, the others don't see it.
  // In the list createdBy is only the id of the user
  const isMyPlace = loggedUser && place.createdBy === loggedUser._id;

  // the first photo is the cover. If the place has no photo yet, I show my badge placeholder
  let imageSrc = placeholderImg;
  let hasPhoto = false;
  if (place.images && place.images.length > 0) {
    // the photo is a 120px square, so a 300px copy stays sharp on Retina screens
    imageSrc = photoSize(place.images[0], 300);
    hasPhoto = true;
  }

  // small tag: coral for want to go, turquoise for been there
  let visitedText = "Want to go";
  let tagClass = "place-tag place-tag--want";
  if (place.visited === true) {
    visitedText = "Been there";
    tagClass = "place-tag place-tag--been";
  }

  // I only show the first 3 features, so the card stays small
  const someFeatures = place.features.slice(0, 3);

  // when the mouse is over the card (or the keyboard is on it), I tell the page which place it is,
  // so the map can make its pin bigger. Only the home and My places pages send these props
  const handleMouseEnter = () => {
    if (props.onHover) {
      props.onHover(place._id);
    }
  };

  const handleMouseLeave = () => {
    if (props.onLeave) {
      props.onLeave();
    }
  };

  return (
    <Link
      to={`/places/${place._id}`}
      className="place-card"
      title={place.name}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      {/* a square photo on the left. Nothing covers it, the rating and my pin are next to the name */}
      <div className="place-card-photo">
        {/* loading lazy: the browser only downloads the photo when the card is about to show on the screen */}
        <img
          src={imageSrc}
          alt={place.name}
          className={hasPhoto ? "" : "place-card-placeholder"}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="place-card-info">
        {/* the name with the rating on the right of the same line */}
        <div className="place-card-title">
          {/* my own places get the coral pin of the My places tab in front of the name.
              CSS only shows it on the home list (on My places they are all mine) */}
          {isMyPlace && (
            <span className="place-card-mine" title="Added by you">
              <PinIcon />
              <span className="visually-hidden">Added by you</span>
            </span>
          )}

          <h3>{place.name}</h3>

          {/* the backend sends the average and how many reviews. No reviews: I show nothing */}
          {place.reviewCount > 0 && (
            <span
              className="place-card-rating"
              title={place.averageRating.toFixed(1) + " out of 5, " + place.reviewCount + " reviews"}
            >
              <span className="ws-star" aria-hidden="true">★</span> {place.averageRating.toFixed(1)}
              <span className="place-card-reviews"> ({place.reviewCount})</span>
            </span>
          )}
        </div>

        <p>
          <span className="place-card-type">{place.type}</span>
          {isMyPlace && <span className={tagClass}>{visitedText}</span>}
        </p>

        <div className="place-card-chips">
          {someFeatures.map((eachFeature) => {
            return (
              <span key={eachFeature} className="ws-chip">
                {eachFeature}
              </span>
            );
          })}
        </div>
      </div>
    </Link>
  );
}

export default PlaceCard;
