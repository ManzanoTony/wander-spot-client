import { useState } from "react";
import RatingStars from "./RatingStars";

// the same form to write a review and to edit one
function ReviewForm(props) {

  const { startRating, startComment, handleSave, handleCancel, errorMessage, buttonText } = props;

  const [rating, setRating] = useState(startRating);
  const [comment, setComment] = useState(startComment);

  const handleCommentChange = (e) => setComment(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();

    const body = {
      rating,
      comment,
    };

    handleSave(body);
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <label>Rating:</label>
      <RatingStars rating={rating} setRating={setRating} />

      <label>Comment:</label>
      <textarea
        className="ws-input"
        name="comment"
        rows="3"
        value={comment}
        onChange={handleCommentChange}
      />

      <div className="review-form-buttons">
        {handleCancel && (
          <button className="ws-btn ws-btn--outline" type="button" onClick={handleCancel}>
            Cancel
          </button>
        )}
        <button className="ws-btn" type="submit">{buttonText}</button>
      </div>

      {errorMessage && <p className="ws-error-text">{errorMessage}</p>}
    </form>
  );
}

export default ReviewForm;
