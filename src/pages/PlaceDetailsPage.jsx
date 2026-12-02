import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import service from "../services/index.services";

import PlaceMap from "../components/PlaceMap";
import Loader from "../components/Loader";
import ConfirmDialog from "../components/ConfirmDialog";
import ReviewForm from "../components/ReviewForm";
import ReviewCard from "../components/ReviewCard";
import ShareButton from "../components/ShareButton";
import RatingStars from "../components/RatingStars";
import MapStyleButton from "../components/MapStyleButton";
import PhotoGallery from "../components/PhotoGallery";

// here go the photo, info, mini map and reviews of one place
function PlaceDetailsPage() {

  const navigate = useNavigate();

  const { placeId } = useParams();

  const { loggedUser } = useContext(AuthContext);

  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [isEditingReview, setIsEditingReview] = useState(false);
  const [showDeleteReviewDialog, setShowDeleteReviewDialog] = useState(false);
  const [reviewErrorMessage, setReviewErrorMessage] = useState(null);

  // "map" or "satellite" for the mini map, so I can see what the spot really looks like
  const [mapStyle, setMapStyle] = useState("map");

  useEffect(() => {
    getData();
  }, [placeId]); // if the id in the URL changes, the new place loads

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

  const handleDelete = async () => {
    try {
      // the backend also deletes the reviews of this place
      await service.delete(`/places/${placeId}`);
      navigate("/");
    } catch (error) {
      console.log(error);
      navigate("/error");
    }
  };

  // only  one review per place
  let myReview = null;
  if (loggedUser && reviews !== null) {
    reviews.forEach((eachReview) => {
      if (eachReview.author._id === loggedUser._id) {
        myReview = eachReview;
      }
    });
  }

  // after every change to a review I call getData again, so the list and the average update
  const handleCreateReview = async (body) => {
    try {
      await service.post(`/places/${placeId}/reviews`, body);
      setReviewErrorMessage(null);
      getData();
    } catch (error) {
      console.log(error);
      if (error.response && error.response.status === 400) {
        setReviewErrorMessage(error.response.data.message);
      } else {
        navigate("/error");
      }
    }
  };

  const handleEditReview = async (body) => {
    try {
      await service.put(`/reviews/${myReview._id}`, body);
      setReviewErrorMessage(null);
      setIsEditingReview(false);
      getData();
    } catch (error) {
      console.log(error);
      if (error.response && error.response.status === 400) {
        setReviewErrorMessage(error.response.data.message);
      } else {
        navigate("/error");
      }
    }
  };

  const handleDeleteReview = async () => {
    try {
      await service.delete(`/reviews/${myReview._id}`);
      setShowDeleteReviewDialog(false);
      getData();
    } catch (error) {
      console.log(error);
      navigate("/error");
    }
  };

  const handleStartEditReview = () => {
    setReviewErrorMessage(null);
    setIsEditingReview(true);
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
      {/* the photos in a Cover Flow (or the placeholder if there are none) */}
      <PhotoGallery images={place.images} placeName={place.name} />

      <h1>{place.name}</h1>

      {/* the rating right under the name, like on Google Maps. The link jumps down to the reviews */}
      <div className="details-rating">
        {averageRating ? (
          <>
            <RatingStars rating={Math.round(averageRating)} />
            <b>{averageRating}</b>
            <span>·</span>
            <a href="#reviews">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </a>
          </>
        ) : (
          <span className="details-no-reviews">No reviews yet</span>
        )}
      </div>

      {/* everyone can share a place, logged in or not */}
      <ShareButton placeName={place.name} />

      <p>
        {place.type} · {place.visited ? "Been there" : "Want to go"}
      </p>


      {place.features.length > 0 && (
        <ul>
          {place.features.map((eachFeature) => {
            return <li key={eachFeature}>{eachFeature}</li>;
          })}
        </ul>
      )}

      {place.description && <p>{place.description}</p>}

      <p>Added by {place.createdBy.username}</p>

      {/* only the person who added the place sees these */}
      {isMyPlace && (
        <div className="owner-buttons">
          <Link to={`/places/${place._id}/edit`} className="ws-btn ws-btn--outline">Edit place</Link>
          <button className="ws-btn ws-btn--danger" onClick={() => setShowDeleteDialog(true)}>
            Delete place
          </button>
        </div>
      )}

      {showDeleteDialog && (
        <ConfirmDialog
          message="Delete this place? Its reviews will be deleted too."
          handleConfirm={handleDelete}
          handleCancel={() => setShowDeleteDialog(false)}
        />
      )}

      {/* the same map component as the home page, but small and zoomed in on this place */}
      <div className={mapStyle === "satellite" ? "map-box satellite-on" : "map-box"}>
        <PlaceMap
          places={[place]}
          center={[place.latitude, place.longitude]}
          zoom={13}
          className="mini-map"
          mapStyle={mapStyle}
        />
        <MapStyleButton mapStyle={mapStyle} setMapStyle={setMapStyle} className="map-style-button" />
      </div>

      <h2 id="reviews">Reviews</h2>

      {!loggedUser && (
        <p>
          <Link to="/login">Log in</Link> to write a review
        </p>
      )}

      {loggedUser && myReview === null && (
        <div>
          <h3>Write a review</h3>
          <ReviewForm
            startRating={0}
            startComment=""
            handleSave={handleCreateReview}
            errorMessage={reviewErrorMessage}
            buttonText="Post review"
          />
        </div>
      )}

      {reviews.length === 0 && <p>Be the first to write a review</p>}

      <div className="review-list">
        {reviews.map((eachReview) => {
          const isMine = myReview !== null && eachReview._id === myReview._id;

          // my review turns into the form while I edit it
          if (isMine && isEditingReview) {
            return (
              <ReviewForm
                key={eachReview._id}
                startRating={eachReview.rating}
                startComment={eachReview.comment}
                handleSave={handleEditReview}
                handleCancel={() => setIsEditingReview(false)}
                errorMessage={reviewErrorMessage}
                buttonText="Save review"
              />
            );
          }

          return (
            <ReviewCard
              key={eachReview._id}
              review={eachReview}
              isMine={isMine}
              handleEdit={handleStartEditReview}
              handleDelete={() => setShowDeleteReviewDialog(true)}
            />
          );
        })}
      </div>

      {showDeleteReviewDialog && (
        <ConfirmDialog
          message="Delete your review?"
          handleConfirm={handleDeleteReview}
          handleCancel={() => setShowDeleteReviewDialog(false)}
        />
      )}
    </div>
  );
}

export default PlaceDetailsPage;
