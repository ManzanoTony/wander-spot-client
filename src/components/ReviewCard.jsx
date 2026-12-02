import RatingStars from "./RatingStars";
import { EditIcon, DeleteIcon } from "./NavIcons";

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
          {/* glass pills, the same as the rest of the app. Delete is red */}
          <button className="pill-link" type="button" onClick={handleEdit}>
            <EditIcon />
            Edit
          </button>
          <button className="pill-link pill-link--danger" type="button" onClick={handleDelete}>
            <DeleteIcon />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default ReviewCard;
