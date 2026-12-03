import { useState } from "react";
import RatingStars from "./RatingStars";

// the same form to write a review and to edit one
function ReviewForm(props) {

  const { startRating, startComment, handleSave, handleCancel, errorMessage, buttonText } = props;

  const [rating, setRating] = useState(startRating);
  const [comment, setComment] = useState(startComment);
  const [formError, setFormError] = useState(null);

  const handleCommentChange = (e) => setComment(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError(null);

    // the stars are buttons, not an input, so I check them myself
    if (rating === 0) {
      setFormError("Please choose a rating");
      return;
    }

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

      <label htmlFor="review-comment">Comment:</label>
      <textarea
        id="review-comment"
        className="ws-input"
        name="comment"
        rows="3"
        required
        minLength={3}
        maxLength={500}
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

      {formError && <p className="ws-error-text">{formError}</p>}
      {errorMessage && <p className="ws-error-text">{errorMessage}</p>}
    </form>
  );
}

export default ReviewForm;
