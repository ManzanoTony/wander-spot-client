import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PlaceMap from "./PlaceMap";
import MessageDialog from "./MessageDialog";
import MapStyleButton from "./MapStyleButton";
import MapSearchBar from "./MapSearchBar";
import service from "../services/index.services";
import shrinkImage from "../utils/shrinkImage";
import searchTown from "../utils/searchTown";

// the same form for adding and editing a place.
// The page gives me the starting values and what to do when I save
function PlaceForm(props) {

  const { place, handleSave, errorMessage, buttonText } = props;

  const [name, setName] = useState(place.name);
  const [type, setType] = useState(place.type);
  const [description, setDescription] = useState(place.description);
  const [features, setFeatures] = useState(place.features);
  const [visited, setVisited] = useState(place.visited);
  const [latitude, setLatitude] = useState(place.latitude);
  const [longitude, setLongitude] = useState(place.longitude);

  // the links of the photos in Cloudinary. When I edit, it starts with the photos the place already has
  const maxPhotos = 10;
  const [images, setImages] = useState(place.images || []);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const isFull = images.length >= maxPhotos;
  const [isDragging, setIsDragging] = useState(false); // true while I hold a photo over the box

  const allTypes = ["beach", "lake", "river", "campsite", "overnight parking", "nature spot", "viewpoint"];
  const allFeatures = [
    "dog friendly", "nudist", "overnight allowed", "drinking water", "toilets", "showers", "shade",
    "free", "electricity", "grey water dump", "black water dump", "good phone signal", "wifi", "supermarket nearby",
  ];

  const handleNameChange = (e) => setName(e.target.value);
  const handleTypeChange = (e) => setType(e.target.value);
  const handleDescriptionChange = (e) => setDescription(e.target.value);
  const handleVisitedChange = (e) => setVisited(e.target.checked);

  const handleFeatureChange = (e) => {
    const feature = e.target.value;
    if (e.target.checked) {
      setFeatures([...features, feature]);
    } else {
      const newFeatures = features.filter((eachFeature) => eachFeature !== feature);
      setFeatures(newFeatures);
    }
  };

  const handleMapClick = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
  };

  const [flyTarget, setFlyTarget] = useState(null);
  const [locateMessage, setLocateMessage] = useState(null);

  // satellite helps me put the pin on the exact spot
  // when I add a place, the map starts like the home map was (map or satellite). When I edit, as the normal map
  let startStyle = "map";
  if (place.latitude === null && sessionStorage.getItem("homeMapStyle") === "satellite") {
    startStyle = "satellite";
  }
  const [mapStyle, setMapStyle] = useState(startStyle);
  const [formError, setFormError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Cancel goes back to the page I was on before, the same as the Back pill. Nothing is saved.
  // If I opened the form from a shared link there is no page before, then I go to the map
  const handleCancel = () => {
    if (location.key === "default") {
      navigate("/");
    } else {
      navigate(-1);
    }
  };

  // the message under the search bar if the town is not found
  const [searchMessage, setSearchMessage] = useState(null);

  // I search a town and the map flies there. It doesn't drop the pin, I tap the exact spot myself
  const handleSearch = async (text) => {
    setSearchMessage(null);

    try {
      const center = await searchTown(text);

      if (center === null) {
        setSearchMessage("We couldn't find that place");
        return;
      }

      setFlyTarget({ center: center, zoom: 14 });
    } catch (error) {
      console.log(error);
      setSearchMessage("The search is not working right now, please try again later");
    }
  };

  // drops the pin where I'm standing, handy when I'm already at the spot
  const handleUseMyLocation = () => {
    setLocateMessage(null);

    if (!navigator.geolocation) {
      setLocateMessage("Your browser can't share your location.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setFlyTarget({ center: [position.coords.latitude, position.coords.longitude], zoom: 16 });
      },
      (error) => {
        console.log(error);
        // the code tells me why: 1 blocked in the browser, 2 off on the device, 3 too slow
        if (error.code === 1) {
          setLocateMessage("Location is blocked in your browser.");
        } else if (error.code === 2) {
          setLocateMessage("Location is turned off on your device or for this browser.");
        } else {
          setLocateMessage("We couldn't find your location in time. Please try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // the photos go to Cloudinary as soon as I choose them or drop them, and I keep the links they give back
  const uploadPhotos = async (files) => {
    if (files.length === 0) {
      return;
    }

    setFormError(null);

    // a place can have max 10 photos, so I only upload the ones that still fit
    const freeSpots = maxPhotos - images.length;
    let filesToUpload = files;
    if (files.length > freeSpots) {
      filesToUpload = files.slice(0, freeSpots);
      setFormError("Only " + freeSpots + " more photos fit (max " + maxPhotos + ")");
    }

    setIsUploading(true);
    const newLinks = [];

    // one photo after the other, so I can show "Uploading photo 2 of 4"
    for (let i = 0; i < filesToUpload.length; i++) {
      setUploadProgress("Uploading photo " + (i + 1) + " of " + filesToUpload.length + "...");

      try {
        // phone photos are big, so I make them smaller first
        const smallImage = await shrinkImage(filesToUpload[i]);

        // "image" must be the same name as uploader.single("image") in the backend
        const uploadData = new FormData();
        uploadData.append("image", smallImage, "photo.jpg");

        const response = await service.post("/upload", uploadData);
        newLinks.push(response.data.imageUrl);
      } catch (error) {
        console.log(error);
        // I stay on the form, so I don't lose what I already typed or the photos that worked
        setFormError("We couldn't upload one of the photos, please try another one");
      }
    }

    // the new photos go after the ones I already had, so editing adds photos instead of replacing them
    setImages([...images, ...newLinks]);
    setIsUploading(false);
    setUploadProgress(null);
  };

  // when I choose photos with the button (or tap the box on a phone)
  const handleFileUpload = (e) => {
    // files is not a normal array, so I turn it into one
    const files = Array.from(e.target.files);
    uploadPhotos(files);
    // this lets me choose the same photo again later
    e.target.value = "";
  };

  // drag and drop on big screens and iPad. preventDefault stops the browser from opening the photo in the tab
  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isUploading && !isFull) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (isUploading || isFull) {
      return;
    }

    // I only keep the files that are photos
    const droppedFiles = Array.from(e.dataTransfer.files);
    const photos = droppedFiles.filter((eachFile) => eachFile.type.startsWith("image/"));
    if (photos.length === 0) {
      setFormError("Please drop a photo");
      return;
    }

    uploadPhotos(photos);
  };

  // takes out only the photo I tapped the x on
  const handleRemovePhoto = (indexToRemove) => {
    const newImages = images.filter((eachImage, index) => index !== indexToRemove);
    setImages(newImages);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError(null);

    // the pin is not an input, so the browser can't check it for me
    if (latitude === null) {
      setFormError("Please tap the map to choose where the place is");
      return;
    }

    // a viewpoint can't be nudist, so I take it out in case it was ticked before changing the type
    let featuresToSave = features;
    if (type === "viewpoint") {
      featuresToSave = features.filter((eachFeature) => eachFeature !== "nudist");
    }

    const body = {
      name,
      type,
      description,
      features: featuresToSave,
      visited,
      latitude,
      longitude,
      images,
    };

    handleSave(body);
  };

  // the pin only shows after I tap the map
  let droppedPin = null;
  if (latitude !== null) {
    droppedPin = [latitude, longitude];
  }

  // when I edit, the map opens on the place. When I add, it opens where the home map was (or on Spain)
  let mapCenter = [40.0, -3.7];
  let mapZoom = 6;
  const savedView = sessionStorage.getItem("homeMapView");
  if (place.latitude !== null) {
    mapCenter = [place.latitude, place.longitude];
    mapZoom = 13;
  } else if (savedView) {
    // adding: the map opens on the same spot and zoom I was looking at on the home page
    const view = JSON.parse(savedView);
    mapCenter = view.center;
    mapZoom = view.zoom;
  }

  return (
    <div className="place-form-page">
      <div className="place-form-map">
        {/* search a town to move the map there, then tap the spot. It's outside the place form
            (a form can't be inside another form) */}
        <MapSearchBar handleSearch={handleSearch} message={searchMessage}>
          {/* type="button", so it doesn't start the search. On phones only the icon shows (CSS) */}
          <button className="ws-btn ws-btn--outline place-form-locate" type="button" onClick={handleUseMyLocation} aria-label="Use my location">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
              <path d="M12 2 L12 5 M12 19 L12 22 M2 12 L5 12 M19 12 L22 12" />
            </svg>
            <span className="locate-text">My location</span>
          </button>
        </MapSearchBar>

        {/* this box lets the Map / Satellite button float in the corner of the map */}
        <div className={mapStyle === "satellite" ? "map-box satellite-on" : "map-box"}>
          <PlaceMap
            places={[]}
            center={mapCenter}
            zoom={mapZoom}
            onMapClick={handleMapClick}
            droppedPin={droppedPin}
            flyTarget={flyTarget}
            mapStyle={mapStyle}
          />
          <MapStyleButton mapStyle={mapStyle} setMapStyle={setMapStyle} className="map-style-button" />
        </div>
        {latitude === null && <p className="place-form-hint">Tap the map to drop the pin</p>}
        {latitude !== null && (
          <p className="place-form-hint">
            Pin at {latitude.toFixed(5)}, {longitude.toFixed(5)}. Tap again to move it
          </p>
        )}

        {locateMessage && (
          <MessageDialog message={locateMessage} handleClose={() => setLocateMessage(null)} />
        )}
      </div>

      <form className="place-form" onSubmit={handleSubmit}>
        {/* the form is in 3 glass cards, like the details page: what it is, its features, description and photos */}
        <section className="place-form-card">
          <h2>What is it?</h2>
          <label htmlFor="place-name">Name:</label>
          <input
            id="place-name"
            className="ws-input"
            type="text"
            name="name"
            required
            minLength={3}
            maxLength={60}
            value={name}
            onChange={handleNameChange}
          />

          <label htmlFor="place-type">Type:</label>
          <select id="place-type" className="ws-select" name="type" required value={type} onChange={handleTypeChange}>
            <option value="">Choose a type</option>
            {allTypes.map((eachType) => {
              return (
                <option key={eachType} value={eachType}>
                  {eachType}
                </option>
              );
            })}
          </select>
        </section>

        <section className="place-form-card">
          {/* the counter only shows when I picked something */}
          <h2>
            Features{features.length > 0 && <span className="chip-count"> · {features.length} selected</span>}
          </h2>
          <p className="field-help">Tap all that apply</p>
          {/* each feature is a glass chip I can tap. Inside it's still a real checkbox (hidden),
              so the keyboard and screen readers work like before */}
          <div className="chip-list">
            {allFeatures.map((eachFeature) => {
              // no nudist checkbox for viewpoints
              if (eachFeature === "nudist" && type === "viewpoint") {
                return null;
              }

              return (
                <label key={eachFeature} className="chip-option">
                  <input
                    className="chip-input"
                    type="checkbox"
                    value={eachFeature}
                    checked={features.includes(eachFeature)}
                    onChange={handleFeatureChange}
                  />
  <svg className="chip-plus" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                    strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5 L12 19 M5 12 L19 12" />
                  </svg>
                  <svg className="chip-check" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5 L10 17 L19 7" />
                  </svg>
                  {eachFeature}
                </label>
              );
            })}
          </div>

          {/* a switch like in the iPhone settings. Inside it's still a real checkbox (hidden) */}
          <label className="toggle-switch">
            <input className="toggle-input" type="checkbox" name="visited" checked={visited} onChange={handleVisitedChange} />
            <span className="toggle-track" aria-hidden="true">
              <span className="toggle-thumb"></span>
            </span>
            I've been there
          </label>
        </section>

        <section className="place-form-card">
          <h2>Description and photos</h2>
          <label htmlFor="place-description">Description (optional):</label>
          <textarea
            id="place-description"
            className="ws-input"
            name="description"
            rows="4"
            maxLength={1000}
            value={description}
            onChange={handleDescriptionChange}
          />

          <label>
            Photos (optional): <span className="photo-count">{images.length} / {maxPhotos}</span>
          </label>

          {/* the whole box is a label, so clicking or tapping it opens the file picker.
              On phones this lets me take photos or choose them from the gallery */}
          <label
            className={"photo-drop" + (isDragging ? " is-dragging" : "") + (isUploading || isFull ? " is-uploading" : "")}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <circle cx="9" cy="10" r="1.6" />
              <path d="M21 16 L15.5 11 L6 19" />
            </svg>
            {isFull ? (
              <span>Maximum {maxPhotos} photos</span>
            ) : (
              <>
                {/* CSS shows the first text on iPad and computers (they can drag) and the second one on phones */}
                <span className="photo-drop-text-big">Choose photos or drag them here</span>
                <span className="photo-drop-text-small">Choose photos</span>
              </>
            )}
            <input
              className="photo-drop-input"
              type="file"
              name="image"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              disabled={isUploading || isFull}
            />
          </label>

          {isUploading && <p className="place-form-hint">{uploadProgress}</p>}

          {/* small squares of my photos, each one with an x to take it out */}
          {images.length > 0 && (
            <div className="photo-grid">
              {images.map((eachImage, index) => {
                return (
                  <div className="photo-thumb" key={eachImage}>
                    <img src={eachImage} alt={"Photo " + (index + 1) + " of the place"} />
                    <button
                      className="photo-remove"
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      aria-label={"Remove photo " + (index + 1)}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
                        strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6 L18 18 M18 6 L6 18" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* the messages go right above Save, so I see them next to the button I just pressed.
            Save is at the end of the form, where my eyes are when I finish */}
        {formError && <p className="ws-error-text place-form-error">{formError}</p>}
        {errorMessage && <p className="ws-error-text place-form-error">{errorMessage}</p>}

        {/* Cancel is a quiet glass pill, Save the coral main button. type="button", so Cancel never saves */}
        <div className="place-form-buttons">
          <button className="ws-btn ws-btn--outline" type="button" onClick={handleCancel}>Cancel</button>
          {/* I can't save while the photo is uploading, or the place would be saved without it */}
          <button className="ws-btn ws-btn--accent" type="submit" disabled={isUploading}>{buttonText}</button>
        </div>
      </form>
    </div>
  );
}

export default PlaceForm;
