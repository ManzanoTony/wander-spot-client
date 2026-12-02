import { useState } from "react";

// 5 stars rating
function RatingStars(props) {

  const { rating, setRating } = props;

  const stars = [1, 2, 3, 4, 5];

  // the star I just tapped pops (only in the picker). popCount changes the key of that star,
  // so React draws it again and the pop plays again, even if I tap the same star twice
  const [poppedStar, setPoppedStar] = useState(null);
  const [popCount, setPopCount] = useState(0);

  const handleStarClick = (star) => {
    setRating(star);
    setPoppedStar(star);
    setPopCount(popCount + 1);
  };

  return (
    <div className="rating-stars">
      {stars.map((eachStar) => {
        let starClass = "star";
        if (eachStar <= rating) {
          starClass = "star star--on";
        }

        if (setRating) {
          let popClass = "";
          let starKey = eachStar;
          if (eachStar === poppedStar) {
            popClass = " ws-star-pop";
            starKey = eachStar + "-" + popCount;
          }

          return (
            <button
              key={starKey}
              type="button"
              className={"star-button " + starClass + popClass}
              onClick={() => handleStarClick(eachStar)}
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
