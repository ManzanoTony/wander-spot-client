import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import service from "../services/index.services";

import PlaceMap from "../components/PlaceMap";
import Loader from "../components/Loader";
import placeholderImg from "../assets/place-placeholder.svg";

// here go the photo, info, mini map and reviews of one place
function PlaceDetailsPage() {

  const navigate = useNavigate();

  // the id of the place comes from the URL: /places/:placeId
  const { placeId } = useParams();

  const { loggedUser } = useContext(AuthContext);

  // null means the data did not arrive yet
  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    getData();
  }, [placeId]); // if the id in the URL changes, I load the new place

  const getData = async () => {
    try {
      // both routes are public, so this page works without login
      const placeResponse = await service.get(`/places/${placeId}`);
      const reviewsResponse = await service.get(`/places/${placeId}/reviews`);

      setPlace(placeResponse.data);
      setReviews(reviewsResponse.data);
    } catch (error) {
      console.log(error);
      // 400 is a wrong id and 404 is a place that doesn't exist (maybe deleted), so I show Page not found
      if (error.response && (error.response.status === 400 || error.response.status === 404)) {
        navigate("/not-found");
      } else {
        navigate("/error");
      }
    }
  };

  if (place === null || reviews === null) {
    return <Loader />;
  }

  // the average is not saved in the database, I calculate it from the reviews
  let averageRating = null;
  if (reviews.length > 0) {
    let total = 0;
    reviews.forEach((eachReview) => {
      total = total + eachReview.rating;
    });
    averageRating = (total / reviews.length).toFixed(1);
  }

  // createdBy comes with the username (populate in the backend), so I compare its _id with mine
  const isMyPlace = loggedUser && loggedUser._id === place.createdBy._id;

  return (
    <div>
      {/* when Cloudinary is ready, places will have their own photo */}
      <img src={place.imageUrl || placeholderImg} alt={place.name} width="300" />

      <h1>{place.name}</h1>

      <p>
        {place.type} · {place.visited ? "Been there" : "Want to go"}
      </p>

      {averageRating ? (
        <p>
          Rating: {averageRating} / 5 ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
        </p>
      ) : (
        <p>No reviews yet</p>
      )}

      {place.features.length > 0 && (
        <ul>
          {place.features.map((eachFeature) => {
            return <li key={eachFeature}>{eachFeature}</li>;
          })}
        </ul>
      )}

      {place.description && <p>{place.description}</p>}

      <p>Added by {place.createdBy.username}</p>

      {/* only the person who added the place sees these. The delete button works from Wednesday */}
      {isMyPlace && (
        <div>
          <Link to={`/places/${place._id}/edit`}>Edit place</Link>
        </div>
      )}

      {/* the same map component as the home page, but small and zoomed in on this place */}
      <PlaceMap
        places={[place]}
        center={[place.latitude, place.longitude]}
        zoom={13}
        className="mini-map"
      />

      <h2>Reviews</h2>

      {reviews.length === 0 && <p>Be the first to write a review</p>}

      {reviews.map((eachReview) => {
        return (
          <div key={eachReview._id}>
            <p>
              <b>{eachReview.author.username}</b> · {eachReview.rating} / 5
            </p>
            <p>{eachReview.comment}</p>
            <p>{new Date(eachReview.createdAt).toLocaleDateString()}</p>
          </div>
        );
      })}
    </div>
  );
}

export default PlaceDetailsPage;
