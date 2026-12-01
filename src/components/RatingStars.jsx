// 5 stars rating
function RatingStars(props) {

  const { rating, setRating } = props;

  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="rating-stars">
      {stars.map((eachStar) => {
        let starClass = "star";
        if (eachStar <= rating) {
          starClass = "star star--on";
        }

        if (setRating) {
          return (
            <button
              key={eachStar}
              type="button"
              className={"star-button " + starClass}
              onClick={() => setRating(eachStar)}
              aria-label={eachStar + " stars"}
            >
              ★
            </button>
          );
        }

        return (
          <span key={eachStar} className={starClass}>
            ★
          </span>
        );
      })}
    </div>
  );
}

export default RatingStars;
