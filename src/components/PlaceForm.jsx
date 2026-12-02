import { useState } from "react";
import PlaceMap from "./PlaceMap";
import MessageDialog from "./MessageDialog";
import MapStyleButton from "./MapStyleButton";
import service from "../services/index.services";
import shrinkImage from "../utils/shrinkImage";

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

  // the link of the photo in Cloudinary. When I edit, it starts with the photo the place already has
  const [imageUrl, setImageUrl] = useState(place.imageUrl || "");
  const [isUploading, setIsUploading] = useState(false);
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
  const [mapStyle, setMapStyle] = useState("map");
  const [formError, setFormError] = useState(null);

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

  // the photo goes to Cloudinary as soon as I choose it or drop it, and I keep the link it gives back
  const uploadPhoto = async (file) => {
    if (!file) {
      return;
    }

    setFormError(null);
    setIsUploading(true);

    try {
      // phone photos are big, so I make them smaller first
      const smallImage = await shrinkImage(file);

      // "image" must be the same name as uploader.single("image") in the backend
      const uploadData = new FormData();
      uploadData.append("image", smallImage, "photo.jpg");

      const response = await service.post("/upload", uploadData);
      setImageUrl(response.data.imageUrl);
    } catch (error) {
      console.log(error);
      // I stay on the form, so I don't lose what I already typed
      setFormError("We couldn't upload the photo, please try another one");
    }

    setIsUploading(false);
  };

  // when I choose a photo with the button (or tap the box on a phone)
  const handleFileUpload = (e) => {
    uploadPhoto(e.target.files[0]);
  };

  // drag and drop on big screens and iPad. preventDefault stops the browser from opening the photo in the tab
  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isUploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (isUploading) {
      return;
    }

    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith("image/")) {
      setFormError("Please drop a photo");
      return;
    }

    uploadPhoto(file);
  };

  const handleRemovePhoto = () => setImageUrl("");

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
      imageUrl,
    };

    handleSave(body);
  };

  // the pin only shows after I tap the map
  let droppedPin = null;
  if (latitude !== null) {
    droppedPin = [latitude, longitude];
  }

  // when I edit, the map opens on the place. When I add, it shows Spain
  let mapCenter = [40.0, -3.7];
  let mapZoom = 6;
  if (place.latitude !== null) {
    mapCenter = [place.latitude, place.longitude];
    mapZoom = 13;
  }

  return (
    <div className="place-form-page">
      <div className="place-form-map">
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

        <button className="ws-btn ws-btn--outline place-form-locate" type="button" onClick={handleUseMyLocation}>
          Use my location
        </button>
        {locateMessage && (
          <MessageDialog message={locateMessage} handleClose={() => setLocateMessage(null)} />
        )}
      </div>

      <form className="place-form" onSubmit={handleSubmit}>
        <label>Name:</label>
        <input
          className="ws-input"
          type="text"
          name="name"
          required
          minLength={3}
          maxLength={60}
          value={name}
          onChange={handleNameChange}
        />

        <label>Type:</label>
        <select className="ws-select" name="type" required value={type} onChange={handleTypeChange}>
          <option value="">Choose a type</option>
          {allTypes.map((eachType) => {
            return (
              <option key={eachType} value={eachType}>
                {eachType}
              </option>
            );
          })}
        </select>

        <label>Description:</label>
        <textarea
          className="ws-input"
          name="description"
          rows="4"
          maxLength={1000}
          value={description}
          onChange={handleDescriptionChange}
        />

        <label>Features:</label>
        <div className="filter-features">
          {allFeatures.map((eachFeature) => {
            // no nudist checkbox for viewpoints
            if (eachFeature === "nudist" && type === "viewpoint") {
              return null;
            }

            return (
              <label key={eachFeature} className="filter-check">
                <input
                  type="checkbox"
                  value={eachFeature}
                  checked={features.includes(eachFeature)}
                  onChange={handleFeatureChange}
                />
                {eachFeature}
              </label>
            );
          })}
        </div>

        <label className="filter-check">
          <input type="checkbox" name="visited" checked={visited} onChange={handleVisitedChange} />
          I've been there
        </label>

        <label>Photo (optional):</label>

        {/* the whole box is a label, so clicking or tapping it opens the file picker.
            On phones this lets me take a photo or choose one from the gallery */}
        <label
          className={"photo-drop" + (isDragging ? " is-dragging" : "") + (isUploading ? " is-uploading" : "")}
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
          {/* CSS shows the first text on iPad and computers (they can drag) and the second one on phones */}
          <span className="photo-drop-text-big">Choose a photo or drag it here</span>
          <span className="photo-drop-text-small">Choose a photo</span>
          <input
            className="photo-drop-input"
            type="file"
            name="image"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isUploading}
          />
        </label>

        {isUploading && <p className="place-form-hint">Uploading photo...</p>}

        {imageUrl && (
          <div className="photo-preview">
            <img src={imageUrl} alt="Photo of the place" />
            <button className="ws-btn ws-btn--outline" type="button" onClick={handleRemovePhoto}>
              Remove photo
            </button>
          </div>
        )}

        {/* I can't save while the photo is uploading, or the place would be saved without it */}
        <button className="ws-btn ws-btn--accent" type="submit" disabled={isUploading}>{buttonText}</button>

        {formError && <p className="ws-error-text">{formError}</p>}
        {errorMessage && <p className="ws-error-text">{errorMessage}</p>}
      </form>
    </div>
  );
}

export default PlaceForm;
