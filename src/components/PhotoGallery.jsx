import { useEffect, useState } from "react";
import placeholderImg from "../assets/place-placeholder-glass.svg";
import photoSize from "../utils/photoSize";
import PhotoViewer from "./PhotoViewer";

// the photos of a place.
// Big screens: a mosaic like on Airbnb (one big photo and up to 4 small ones) with "Show all photos".
// Phones and iPad portrait: one photo at a time, I swipe to see the next one (the browser does the swipe).
// Tapping any photo opens it big in the PhotoViewer
function PhotoGallery(props) {

  const { images, placeName } = props;

  // the photo the viewer opens with (and the one the phone carousel shows)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // true on screens of 900px and wider. It changes when I rotate the iPad or resize the window
  const [isBigScreen, setIsBigScreen] = useState(window.innerWidth >= 900);

  useEffect(() => {
    const handleResize = () => {
      setIsBigScreen(window.innerWidth >= 900);
    };
    window.addEventListener("resize", handleResize);

    // when the page closes I stop listening
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // no photos yet: my badge placeholder
  if (!images || images.length === 0) {
    return (
      <div className="gallery-empty">
        <img src={placeholderImg} alt={placeName} />
      </div>
    );
  }

  const openViewer = (index) => {
    setCurrentIndex(index);
    setIsViewerOpen(true);
  };

  // the viewer that opens when I tap a photo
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

  // ---------- big screens: the mosaic ----------
  if (isBigScreen) {
    // max 5 photos in the mosaic, the rest are in "Show all photos"
    const mosaicPhotos = images.slice(0, 5);

    // the class tells the CSS how to place them: 1 photo, 2 photos, 3 photos or 4 and more
    let mosaicClass = "mosaic mosaic--" + mosaicPhotos.length;
    if (mosaicPhotos.length === 5) {
      mosaicClass = "mosaic mosaic--4";
    }

    return (
      <div className="gallery-wrapper">
        <div className={mosaicClass}>
          {mosaicPhotos.map((eachImage, index) => {
            // the first photo is the big one, so it needs a bigger copy
            let width = 600;
            if (index === 0) {
              width = 1200;
            }

            return (
              <button
                key={eachImage}
                type="button"
                className="mosaic-photo"
                onClick={() => openViewer(index)}
                aria-label={"Open photo " + (index + 1) + " of " + images.length}
              >
                <img src={photoSize(eachImage, width)} alt={placeName + ", photo " + (index + 1)} />
              </button>
            );
          })}
        </div>

        {images.length > 1 && (
          <button type="button" className="pill-link gallery-show-all" onClick={() => openViewer(0)}>
            Show all {images.length} photos
          </button>
        )}

        {viewer}
      </div>
    );
  }

  // ---------- phones: swipe carousel ----------

  // the browser scrolls the photos sideways and stops on each one (scroll-snap in the CSS).
  // When it stops, I work out which photo is showing, for the "2 / 5" counter
  const handleScroll = (e) => {
    const carousel = e.target;
    const index = Math.round(carousel.scrollLeft / carousel.clientWidth);
    setCurrentIndex(index);
  };

  return (
    <div className="gallery-wrapper">
      <div className="carousel" onScroll={handleScroll}>
        {images.map((eachImage, index) => {
          return (
            <button
              key={eachImage}
              type="button"
              className="carousel-photo"
              onClick={() => openViewer(index)}
              aria-label={"Open photo " + (index + 1) + " of " + images.length}
            >
              {/* the first photo loads right away, the others only when I swipe close to them */}
              <img
                src={photoSize(eachImage, 900)}
                alt={placeName + ", photo " + (index + 1)}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </button>
          );
        })}
      </div>

      {images.length > 1 && (
        <span className="gallery-counter">
          {currentIndex + 1} / {images.length}
        </span>
      )}

      {viewer}
    </div>
  );
}

export default PhotoGallery;
