import { useRef, useState } from "react";
import placeholderImg from "../assets/place-placeholder-glass.svg";
import photoSize from "../utils/photoSize";
import PhotoViewer from "./PhotoViewer";

// the photos of a place in a Cover Flow, like on the old iPods:
// the photo in the middle faces me, the others are turned to the sides in 3D
function PhotoGallery(props) {

  const { images, placeName } = props;

  // the photo that is in the middle
  const [currentIndex, setCurrentIndex] = useState(0);

  // where my finger started, to know if I swiped left or right.
  // useRef and not useState: it changes right away and doesn't need to redraw the page
  const touchStartX = useRef(null);

  // true while the photo is open big
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // no photos yet: my badge placeholder
  if (!images || images.length === 0) {
    return (
      <div className="gallery-single">
        <img src={placeholderImg} alt={placeName} />
      </div>
    );
  }

  // the viewer that opens when I tap the photo in the middle
  let viewer = null;
  if (isViewerOpen) {
    viewer = (
      <PhotoViewer
        images={images}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
        placeName={placeName}
        handleClose={() => setIsViewerOpen(false)}
      />
    );
  }

  // only one photo: no Cover Flow needed, tapping it opens it big
  if (images.length === 1) {
    return (
      <div className="gallery-single">
        <img
          className="gallery-open"
          src={photoSize(images[0], 900)}
          alt={placeName}
          onClick={() => setIsViewerOpen(true)}
        />
        {viewer}
      </div>
    );
  }

  // tapping the photo in the middle opens it big, tapping a side photo brings it to the middle
  const handlePhotoClick = (index) => {
    if (index === currentIndex) {
      setIsViewerOpen(true);
    } else {
      setCurrentIndex(index);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  // a swipe of 40px or more moves to the next or previous photo
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) {
      return;
    }
    const distance = e.changedTouches[0].clientX - touchStartX.current;
    if (distance < -40) {
      handleNext();
    } else if (distance > 40) {
      handlePrevious();
    }
    touchStartX.current = null;
  };

  // where each photo goes depends on how far it is from the middle one
  const getPhotoStyle = (index) => {
    const distance = index - currentIndex;

    if (distance === 0) {
      // the middle photo: big, facing me, on top of the others
      // zoom-in shows a magnifying glass on computers, because tapping it opens it big
      return { transform: "translateX(-50%) translateZ(0) rotateY(0deg)", opacity: 1, zIndex: 10, cursor: "zoom-in" };
    } else if (distance === 1 || distance === -1) {
      // right next to the middle: to the side and turned
      const side = distance;
      return {
        transform: "translateX(calc(-50% + " + side * 55 + "%)) translateZ(-120px) rotateY(" + side * -45 + "deg)",
        opacity: 0.85,
        zIndex: 5,
      };
    } else if (distance === 2 || distance === -2) {
      // two away: further out, turned more and a bit see-through
      const side = distance / 2;
      return {
        transform: "translateX(calc(-50% + " + side * 95 + "%)) translateZ(-240px) rotateY(" + side * -55 + "deg)",
        opacity: 0.5,
        zIndex: 1,
      };
    } else {
      // the rest wait hidden behind. visibility hidden tells the phone it doesn't have to draw them at all
      const side = distance > 0 ? 1 : -1;
      return {
        transform: "translateX(calc(-50% + " + side * 120 + "%)) translateZ(-320px) rotateY(" + side * -60 + "deg)",
        opacity: 0,
        zIndex: 0,
        pointerEvents: "none",
        visibility: "hidden",
      };
    }
  };

  return (
    <div className="gallery">
      <div className="coverflow" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        {images.map((eachImage, index) => {
          return (
            <img
              key={eachImage}
              className="coverflow-photo"
              src={photoSize(eachImage, 900)}
              alt={placeName + ", photo " + (index + 1) + " of " + images.length}
              style={getPhotoStyle(index)}
              onClick={() => handlePhotoClick(index)}
            />
          );
        })}

        <button
          className="gallery-arrow gallery-arrow--left"
          type="button"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          aria-label="Previous photo"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5 L8 12 L15 19" />
          </svg>
        </button>

        <button
          className="gallery-arrow gallery-arrow--right"
          type="button"
          onClick={handleNext}
          disabled={currentIndex === images.length - 1}
          aria-label="Next photo"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5 L16 12 L9 19" />
          </svg>
        </button>
      </div>

      {/* one dot for each photo, the turquoise one is the photo in the middle */}
      <div className="gallery-dots">
        {images.map((eachImage, index) => {
          return (
            <button
              key={eachImage}
              type="button"
              className={index === currentIndex ? "gallery-dot is-active" : "gallery-dot"}
              onClick={() => setCurrentIndex(index)}
              aria-label={"Show photo " + (index + 1)}
            />
          );
        })}
      </div>

      {viewer}
    </div>
  );
}

export default PhotoGallery;
