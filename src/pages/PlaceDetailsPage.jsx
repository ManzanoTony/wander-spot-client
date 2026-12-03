import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { ToastContext } from "../context/toast.context";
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
import { BackIcon, DirectionsIcon, EditIcon, DeleteIcon } from "../components/NavIcons";

// here go the photo, info, mini map and reviews of one place
function PlaceDetailsPage() {

  const navigate = useNavigate();
  const location = useLocation();

  const { placeId } = useParams();

  const { loggedUser } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [isEditingReview, setIsEditingReview] = useState(false);
  const [showDeleteReviewDialog, setShowDeleteReviewDialog] = useState(false);
  const [reviewErrorMessage, setReviewErrorMessage] = useState(null);

  // "map" or "satellite" for the mini map, so I can see what the spot really looks like
  const [mapStyle, setMapStyle] = useState("map");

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

  useEffect(() => {
    getData();
  }, [placeId]); // if the id in the URL changes, the new place loads

  const handleDelete = async () => {
    try {
      // the backend also deletes the reviews of this place
      await service.delete(`/places/${placeId}`);
      showToast("Place deleted");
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
      showToast("Review posted");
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
      showToast("Review saved");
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
      showToast("Review deleted");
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

  // Back goes to the page I came from. If I opened this page from a shared link there is no page before,
  // React Router calls that first page "default", so then I go to the map
  const handleBack = () => {
    if (location.key === "default") {
      navigate("/");
    } else {
      navigate(-1);
    }
  };

  // Google Maps with the route to this place. On phones it opens the Google Maps app if it's installed
  const directionsUrl =
    "https://www.google.com/maps/dir/?api=1&destination=" + place.latitude + "," + place.longitude;

  // the small tag like on the cards: coral for want to go, turquoise for been there
  let visitedText = "Want to go";
  let tagClass = "place-tag place-tag--want";
  if (place.visited === true) {
    visitedText = "Been there";
    tagClass = "place-tag place-tag--been";
  }

  return (
    <div className="details-page">
      <button className="pill-link details-back" type="button" onClick={handleBack}>
        <BackIcon />
        Back
      </button>

      {/* the photos: a mosaic on big screens, a swipe carousel on phones (or the placeholder if there are none).
          On big screens it goes over both columns and is bigger, like on Airbnb */}
      <div className="details-hero">
        <PhotoGallery images={place.images} placeName={place.name} />
      </div>

      {/* phones: one column. Big screens: main on the left, the location card on the right */}
      <div className="details-main">
        {/* big screens: the name, rating and tags on the left, Share on the right of the same row */}
        <div className="details-title-row details-card">
          <div className="details-title">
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

            <div className="details-tags">
              <span className="details-type">{place.type}</span>
              {/* only the person who added the place sees if they have been there */}
              {isMyPlace && <span className={tagClass}>{visitedText}</span>}
            </div>
          </div>

          {/* big screens: Share on the right of the name. On phones it's in the bar at the bottom.
              Everyone can share a place, logged in or not */}
          <div className="details-actions">
            <ShareButton placeName={place.name} />
          </div>
        </div>

        {place.description && (
          <section className="details-card">
            <h2>About this place</h2>
            <p>{place.description}</p>
          </section>
        )}

        {place.features.length > 0 && (
          <section className="details-card">
            <h2>What's here</h2>
            <div className="details-chips">
              {place.features.map((eachFeature) => {
                return (
                  <span key={eachFeature} className="ws-chip">
                    {eachFeature}
                  </span>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* the location card: on big screens it stays on the right while I scroll */}
      <aside className="details-side">
        <section className="details-card">
          <h2>Location</h2>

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

          {/* big screens: the main action of this card, like the button of a booking card */}
          <a className="ws-btn details-directions-big" href={directionsUrl} target="_blank" rel="noreferrer">
            <DirectionsIcon />
            Directions
          </a>

          <p className="details-coords">
            {place.latitude.toFixed(5)}, {place.longitude.toFixed(5)}
          </p>
          <p className="details-added">Added by {place.createdBy.username}</p>

          {/* only the person who added the place sees these */}
          {isMyPlace && (
            <div className="owner-buttons">
              <Link to={`/places/${place._id}/edit`} className="pill-link">
                <EditIcon />
                Edit place
              </Link>
              <button className="pill-link pill-link--danger" type="button" onClick={() => setShowDeleteDialog(true)}>
                <DeleteIcon />
                Delete place
              </button>
            </div>
          )}
        </section>
      </aside>

      {/* phones: there is no BottomNav on this page, Directions and Share stick to the bottom instead, like on Airbnb.
          createPortal puts the bar straight in the body: inside the glass cards "position: fixed" doesn't work */}
      {createPortal(
        <div className="details-action-bar">
          <a className="pill-link pill-link--primary" href={directionsUrl} target="_blank" rel="noreferrer">
            <DirectionsIcon />
            Directions
          </a>
          <ShareButton placeName={place.name} />
        </div>,
        document.body
      )}

      {showDeleteDialog && (
        <ConfirmDialog
          message="Delete this place? Its reviews will be deleted too."
          handleConfirm={handleDelete}
          handleCancel={() => setShowDeleteDialog(false)}
        />
      )}

      <div className="details-reviews">
        <h2 id="reviews">Reviews</h2>

        {!loggedUser && (
          <p>
            <Link to="/login">Log in</Link> to write a review
          </p>
        )}

        {loggedUser && myReview === null && (
          <div className="details-card">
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
              // the form sits in a glass card, so it floats like the other reviews
              return (
                <div key={eachReview._id} className="details-card">
                  <ReviewForm
                    startRating={eachReview.rating}
                    startComment={eachReview.comment}
                    handleSave={handleEditReview}
                    handleCancel={() => setIsEditingReview(false)}
                    errorMessage={reviewErrorMessage}
                    buttonText="Save review"
                  />
                </div>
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
