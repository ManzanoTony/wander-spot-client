import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import photoSize from "../utils/photoSize";

// a photo opened big over a dark background, to see more details.
// The gallery keeps currentIndex, so when I close this the Cover Flow is on the last photo I saw
function PhotoViewer(props) {

  const { images, currentIndex, setCurrentIndex, placeName, handleClose } = props;

  // true for a moment while the closing animation plays
  const [isClosing, setIsClosing] = useState(false);

  // where my finger started, to know if I swiped left or right
  const touchStartX = useRef(null);

  // the sharp photo is as wide as the screen really is: screen width x pixel density (Retina is 2 or 3).
  // A phone gets about 1200px and a Retina Mac 2560px, nobody downloads more than the screen can show
  let sharpWidth = Math.round(window.innerWidth * (window.devicePixelRatio || 1));
  if (sharpWidth > 2560) {
    sharpWidth = 2560;
  }
  const sharpUrl = photoSize(images[currentIndex], sharpWidth, "auto:best");

  // the gallery photo (900px) is already loaded, so I show it first and the viewer opens right away.
  // When the sharp one finishes loading in the background, I swap them
  const smallUrl = photoSize(images[currentIndex], 900);
  const [loadedSharpUrl, setLoadedSharpUrl] = useState(null);

  useEffect(() => {
    const sharpPhoto = new Image();
    sharpPhoto.onload = () => {
      setLoadedSharpUrl(sharpUrl);
    };
    sharpPhoto.src = sharpUrl;

    // if I move to another photo before it finished, I don't need this one anymore
    return () => {
      sharpPhoto.onload = null;
    };
  }, [sharpUrl]);

  let photoToShow = smallUrl;
  if (loadedSharpUrl === sharpUrl) {
    photoToShow = sharpUrl;
  }

  // the closing animation takes 0.2s, then the gallery removes the viewer
  const closeViewer = () => {
    setIsClosing(true);
    setTimeout(() => {
      handleClose();
    }, 200);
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

  // the keyboard on computers: Esc closes, the arrow keys move between photos.
  // I also stop the page behind from scrolling while the viewer is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsClosing(true);
        setTimeout(() => {
          handleClose();
        }, 200);
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      } else if (e.key === "ArrowRight" && currentIndex < images.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    // when the viewer closes, everything goes back to normal
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [currentIndex, images.length, setCurrentIndex, handleClose]);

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

  // tapping the dark background closes it, tapping the photo doesn't
  const handleBackgroundClick = (e) => {
    if (e.target === e.currentTarget) {
      closeViewer();
    }
  };

  const hasManyPhotos = images.length > 1;

  // createPortal puts the viewer at the end of the page (in body),
  // so it covers everything, also the navbar, wherever the gallery is
  return createPortal(
    <div
      className={isClosing ? "viewer is-closing" : "viewer"}
      onClick={handleBackgroundClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="dialog"
      aria-label={"Photos of " + placeName}
    >
      <img
        className="viewer-photo"
        src={photoToShow}
        alt={placeName + ", photo " + (currentIndex + 1) + " of " + images.length}
      />

      <button className="viewer-button viewer-close" type="button" onClick={closeViewer} aria-label="Close">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6"
          strokeLinecap="round" aria-hidden="true">
          <path d="M6 6 L18 18 M18 6 L6 18" />
        </svg>
      </button>

      {hasManyPhotos && (
        <>
          <p className="viewer-count">{currentIndex + 1} / {images.length}</p>

          <button
            className="viewer-button viewer-arrow viewer-arrow--left"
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
            className="viewer-button viewer-arrow viewer-arrow--right"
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
        </>
      )}
    </div>,
    document.body
  );
}

export default PhotoViewer;
