import RatingStars from "./RatingStars";

//  review. If it belongs to the user, edit and delete also show
function ReviewCard(props) {

  const { review, isMine, handleEdit, handleDelete } = props;

  return (
    <div className="review-card">
      <div className="review-card-top">
        <b>{review.author.username}</b>
        <RatingStars rating={review.rating} />
      </div>

      <p>{review.comment}</p>

      <p className="review-card-date">{new Date(review.createdAt).toLocaleDateString("en-GB")}</p>

      {isMine && (
        <div className="review-card-buttons">
          <button className="ws-btn ws-btn--outline" onClick={handleEdit}>
            Edit
          </button>
          <button className="ws-btn ws-btn--danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default ReviewCard;
