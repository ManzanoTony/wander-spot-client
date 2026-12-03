import { useContext, useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";
import { AuthContext } from "../context/auth.context";

// my own pins instead of the blue Leaflet ones.
// coral glass like the Add buttons: see-through coral, a thin white edge and a white shine on the top left
const pinDefs = `
  <defs>
    <linearGradient id="wsPinCoral" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#EE7C5E"/>
      <stop offset="1" stop-color="#DA5F41"/>
    </linearGradient>
  </defs>
  <path d="M452 160 C438 140 420 124 420 100 A32 32 0 1 1 484 100 C484 124 466 140 452 160 Z"
    fill="url(#wsPinCoral)" fill-opacity="0.72" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M428 94 A25 25 0 0 1 450 72" fill="none" stroke="#FFFFFF" stroke-opacity="0.75"
    stroke-width="5" stroke-linecap="round"/>
`;

const wantToGoSvg = `
  <svg class="map-pin" viewBox="415 64 74 100" xmlns="http://www.w3.org/2000/svg">
    ${pinDefs}
    <circle cx="452" cy="99" r="12" fill="#FFFFFF" fill-opacity="0.95"/>
  </svg>
`;

// "been there" has a check mark inside the white dot
const visitedSvg = `
  <svg class="map-pin" viewBox="415 64 74 100" xmlns="http://www.w3.org/2000/svg">
    ${pinDefs}
    <circle cx="452" cy="99" r="14" fill="#FFFFFF" fill-opacity="0.95"/>
    <path d="M445 99 L450 105 L460 93" fill="none" stroke="#0F5C63" stroke-width="4"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

// the pin-blur layer sits under the drawing and blurs the map behind the pin (style in glass.css)
const pinBlur = '<div class="pin-blur"></div>';

// iconAnchor is the point that touches the place
// popupAnchor opens the little box just above the pin
const wantToGoPin = L.divIcon({
  className: "",
  html: pinBlur + wantToGoSvg,
  iconSize: [30, 40],
  iconAnchor: [15, 38],
  popupAnchor: [0, -38],
});

const visitedPin = L.divIcon({
  className: "",
  html: pinBlur + visitedSvg,
  iconSize: [30, 40],
  iconAnchor: [15, 38],
  popupAnchor: [0, -38],
});

// the "you are here" dot. It's a marker like the pins, so it keeps its size while the map zooms
const userDot = L.divIcon({
  className: "",
  html: '<div class="user-dot"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// listens for taps on the map and sends the coordinates to the form
function MapClickHandler(props) {
  useMapEvents({
    click: (e) => {
      props.onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

// moves the map with a smooth flight every time the page sends a new target
// offsetX moves the center to the left, so the place lands in the middle of the part I can see
function FlyTo(props) {
  const { target, offsetX } = props;
  const map = useMap();

  useEffect(() => {
    const targetPoint = map.project(target.center, target.zoom);
    const shiftedPoint = targetPoint.subtract([offsetX, 0]);
    const shiftedCenter = map.unproject(shiftedPoint, target.zoom);

    map.flyTo(shiftedCenter, target.zoom);
  }, [map, target, offsetX]);

  return null;
}

// zooms the map so all the places fit, instead of showing all of Spain with the pins in a corner.
// paddingLeft keeps them out from under the list on big screens. maxZoom 12, so one place doesn't zoom in too much.
// It runs again when the places change (after a filter)
function FitToPlaces(props) {
  const { places, paddingLeft } = props;
  const map = useMap();

  useEffect(() => {
    if (places.length === 0) {
      return;
    }

    const points = places.map((eachPlace) => [eachPlace.latitude, eachPlace.longitude]);
    map.fitBounds(points, {
      paddingTopLeft: [paddingLeft + 40, 80], // 80: the search bar and buttons on top
      paddingBottomRight: [80, 60], // 80: the round buttons on the right
      maxZoom: 12,
    });
  }, [map, places, paddingLeft]);

  return null;
}

function PlaceMap(props) {

  const { places } = props;

  const { loggedUser } = useContext(AuthContext);

  // if the page doesn't send a center and zoom, I show all of Spain
  const center = props.center || [40.0, -3.7];
  const zoom = props.zoom || 6;

  // ---------- which map images (tiles) I use ----------

  // MapTiler gives the modern map and the satellite photos, sharp on Retina screens.
  // The key is in .env.local and on Vercel. It's public on purpose (map keys are),
  // MapTiler only accepts it from my own sites
  const mapTilerKey = import.meta.env.VITE_MAPTILER_KEY;

  // if there is no key, or MapTiler fails 3 times (limit reached, key blocked...),
  // I go back to the free OpenStreetMap and Esri maps, so the app always has a map
  const [useMapTiler, setUseMapTiler] = useState(Boolean(mapTilerKey));
  const tileErrors = useRef(0);

  const handleTileError = () => {
    tileErrors.current = tileErrors.current + 1;
    if (tileErrors.current >= 3) {
      setUseMapTiler(false);
    }
  };

  // {r} becomes "@2x" on Retina screens, so MapTiler sends sharper images there
  const mapTilerCredit =
    '<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> ' +
    '<a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap contributors</a>';

  let tileUrl;
  let tileCredit;
  if (useMapTiler && props.mapStyle === "satellite") {
    tileUrl = "https://api.maptiler.com/maps/satellite/256/{z}/{x}/{y}{r}.jpg?key=" + mapTilerKey;
    tileCredit = mapTilerCredit;
  } else if (useMapTiler) {
    tileUrl = "https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}{r}.png?key=" + mapTilerKey;
    tileCredit = mapTilerCredit;
  } else if (props.mapStyle === "satellite") {
    tileUrl = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    tileCredit = "Tiles &copy; Esri";
  } else {
    tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    tileCredit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  }

  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} className={props.className}>
      {/* key={tileUrl}: when the map style changes, React makes a new layer, so the credit changes too.
          The map makers ask to always show their credit */}
      <TileLayer
        key={tileUrl}
        url={tileUrl}
        attribution={tileCredit}
        keepBuffer={4}
        eventHandlers={{ tileerror: handleTileError }}
      />

      {props.onMapClick && <MapClickHandler onMapClick={props.onMapClick} />}
      {props.droppedPin && <Marker position={props.droppedPin} icon={wantToGoPin} />}
      {props.fitToPlaces && <FitToPlaces places={places} paddingLeft={props.fitPaddingLeft || 0} />}
      {props.flyTarget && <FlyTo target={props.flyTarget} offsetX={props.flyOffsetX || 0} />}

      {/* "you are here": a turquoise dot with a white border */}
      {props.userPosition && <Marker position={props.userPosition} icon={userDot} />}

      {/* one pin for each place. Tapping the pin opens a small box with a link to the details */}
      {places.map((eachPlace) => {
        // the check mark only shows to the person who added the place, the others see the normal pin.
        // In the list createdBy is the id, on the details page it's the user with the username
        let ownerId = eachPlace.createdBy;
        if (eachPlace.createdBy._id) {
          ownerId = eachPlace.createdBy._id;
        }
        const isMyPlace = loggedUser && ownerId === loggedUser._id;

        let pinIcon = wantToGoPin;
        if (isMyPlace && eachPlace.visited === true) {
          pinIcon = visitedPin;
        }

        return (
          <Marker key={eachPlace._id} position={[eachPlace.latitude, eachPlace.longitude]} icon={pinIcon}>
            <Popup>
              <p>
                <b>{eachPlace.name}</b>
              </p>
              <p>{eachPlace.type}</p>
              <Link to={`/places/${eachPlace._id}`}>See details</Link>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default PlaceMap;
