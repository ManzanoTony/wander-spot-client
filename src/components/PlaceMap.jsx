import { useContext, useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";
import { AuthContext } from "../context/auth.context";
import { ThemeContext } from "../context/theme.context";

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

// tells the page where the map is after every move or zoom
// (the home page remembers it, so Add place can open on the same spot)
function WatchView(props) {
  const map = useMapEvents({
    moveend: () => {
      const center = map.getCenter();
      props.onViewChange([center.lat, center.lng], map.getZoom());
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

// Leaflet only notices when the browser window changes size, not when the map box itself does
// (on the iPhone Safari's bars can make the box bigger without telling the window).
// Then Leaflet still uses the old size and the pins end up in a corner.
// ResizeObserver tells me every time the box changes, and invalidateSize makes Leaflet measure it again
function KeepMapSize() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(map.getContainer());

    // when the map closes I stop watching
    return () => {
      observer.disconnect();
    };
  }, [map]);

  return null;
}

// zooms the map so all the places fit, instead of showing all of Spain with the pins in a corner.
// paddingLeft keeps them out from under the list on big screens. maxZoom 12, so one place doesn't zoom in too much.
// It runs again when the places change (after a filter), and when the map box changes size,
// but only as long as I haven't moved the map myself or searched a town (then I keep that view)
function FitToPlaces(props) {
  const { places, paddingLeft } = props;
  const map = useMap();

  // true after I drag, pinch or zoom the map myself
  const userMoved = useRef(false);

  // true after a search flew the map to a town. A ref, so the size watcher always reads the newest value
  const searched = useRef(false);
  useEffect(() => {
    searched.current = props.searched;
  }, [props.searched]);

  useEffect(() => {
    if (places.length === 0) {
      return;
    }

    const fitPlaces = () => {
      const points = places.map((eachPlace) => [eachPlace.latitude, eachPlace.longitude]);
      map.fitBounds(points, {
        paddingTopLeft: [paddingLeft + 40, 80], // 80: the search bar and buttons on top
        paddingBottomRight: [80, 60], // 80: the round buttons on the right
        maxZoom: 12,
      });
    };

    fitPlaces();

    // touching the map (drag, pinch, zoom buttons) or the mouse wheel means I chose my own view
    const container = map.getContainer();
    const handleUserTouch = () => {
      userMoved.current = true;
    };
    container.addEventListener("pointerdown", handleUserTouch);
    container.addEventListener("wheel", handleUserTouch);

    // if the box changes size, Leaflet measures it again and the places fit again
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      if (userMoved.current === false && searched.current === false) {
        fitPlaces();
      }
    });
    observer.observe(container);

    // when the places change or the map closes, I take the listeners off
    return () => {
      container.removeEventListener("pointerdown", handleUserTouch);
      container.removeEventListener("wheel", handleUserTouch);
      observer.disconnect();
    };
  }, [map, places, paddingLeft]);

  return null;
}

function PlaceMap(props) {

  const { places } = props;

  const { loggedUser } = useContext(AuthContext);

  // in dark mode the street map is MapTiler's dark version (the satellite photos stay the same)
  const { theme } = useContext(ThemeContext);

  // if the page doesn't send a center and zoom, I show all of Spain
  const center = props.center || [40.0, -3.7];
  const zoom = props.zoom || 6;

  // ---------- the pin of the card under the mouse ----------

  // I keep every place marker here, by the id of the place, so I can find one pin later
  const markerRefs = useRef({});

  // when the mouse is over a card in the list, its pin gets the class "pin-active":
  // bigger, turquoise and one small hop (style in glass.css). Only that one pin changes,
  // the others stay as they are. When the mouse leaves, the cleanup takes the class away
  useEffect(() => {
    if (!props.hoveredPlaceId) {
      return;
    }

    const marker = markerRefs.current[props.hoveredPlaceId];
    if (!marker || !marker.getElement()) {
      return;
    }

    const pinElement = marker.getElement();
    pinElement.classList.add("pin-active");

    return () => {
      pinElement.classList.remove("pin-active");
    };
  }, [props.hoveredPlaceId]);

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
  } else if (useMapTiler && theme === "dark") {
    tileUrl = "https://api.maptiler.com/maps/streets-v2-dark/256/{z}/{x}/{y}{r}.png?key=" + mapTilerKey;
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
      {props.onViewChange && <WatchView onViewChange={props.onViewChange} />}
      {props.droppedPin && <Marker position={props.droppedPin} icon={wantToGoPin} />}
      {/* every map measures its box again when it changes size */}
      <KeepMapSize />
      {props.fitToPlaces && (
        <FitToPlaces places={places} paddingLeft={props.fitPaddingLeft || 0} searched={Boolean(props.flyTarget)} />
      )}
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

        // zIndexOffset brings the highlighted pin in front of the pins next to it
        return (
          <Marker
            key={eachPlace._id}
            position={[eachPlace.latitude, eachPlace.longitude]}
            icon={pinIcon}
            zIndexOffset={props.hoveredPlaceId === eachPlace._id ? 1000 : 0}
            ref={(marker) => {
              markerRefs.current[eachPlace._id] = marker;
            }}
          >
            {/* the class names give it the look of the app (glass.css), Leaflet's own look is plain */}
            <Popup>
              <p className="popup-name">{eachPlace.name}</p>
              <p className="popup-type">{eachPlace.type}</p>
              <Link className="popup-link" to={`/places/${eachPlace._id}`}>See details</Link>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default PlaceMap;
