import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import placeholderImg from "../assets/place-placeholder-glass.svg";
import photoSize from "../utils/photoSize";

// one place in the list. The whole card is a link to its details
function PlaceCard(props) {

  const { place } = props;

  const { loggedUser } = useContext(AuthContext);

  // "been there" or "want to go" is only for the person who added the place, the others don't see it.
  // In the list createdBy is only the id of the user
  const isMyPlace = loggedUser && place.createdBy === loggedUser._id;

  // the first photo is the cover. If the place has no photo yet, I show my badge placeholder
  let imageSrc = placeholderImg;
  if (place.images && place.images.length > 0) {
    // a small copy is enough for the small square on the card
    imageSrc = photoSize(place.images[0], 300);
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

  return (
    <Link to={`/places/${place._id}`} className="place-card" title={place.name}>
      {/* the rating sits on the corner of the photo, so the text lines keep their space */}
      <div className="place-card-photo">
        <img src={imageSrc} alt={place.name} />

        {/* the backend sends the average and how many reviews. No reviews: I show nothing */}
        {place.reviewCount > 0 && (
          <span
            className="place-card-rating"
            title={place.averageRating.toFixed(1) + " out of 5, " + place.reviewCount + " reviews"}
          >
            <span className="ws-star" aria-hidden="true">★</span> {place.averageRating.toFixed(1)}
          </span>
        )}
      </div>

      <div className="place-card-info">
        <h3>{place.name}</h3>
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
