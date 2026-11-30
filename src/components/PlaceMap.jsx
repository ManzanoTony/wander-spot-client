import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";

// my own pins instead of the blue Leaflet ones. It's the same coral teardrop as in my logo
// "want to go" has a white dot in the middle
const wantToGoSvg = `
  <svg class="map-pin" viewBox="415 64 74 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M452 160 C438 140 420 124 420 100 A32 32 0 1 1 484 100 C484 124 466 140 452 160 Z"
      fill="#F07C5A" stroke="#0F5C63" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="452" cy="99" r="12" fill="#FFFFFF" stroke="#0F5C63" stroke-width="4"/>
  </svg>
`;

// "been there" has a check mark inside the white dot
const visitedSvg = `
  <svg class="map-pin" viewBox="415 64 74 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M452 160 C438 140 420 124 420 100 A32 32 0 1 1 484 100 C484 124 466 140 452 160 Z"
      fill="#F07C5A" stroke="#0F5C63" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="452" cy="99" r="14" fill="#FFFFFF" stroke="#0F5C63" stroke-width="4"/>
    <path d="M445 99 L450 105 L460 93" fill="none" stroke="#0F5C63" stroke-width="4"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

// iconSize is 30 wide and 40 tall, so the pin looks like a teardrop
// iconAnchor is the point that touches the place: the middle, at the bottom tip
// popupAnchor opens the little box just above the pin
const wantToGoPin = L.divIcon({
  className: "",
  html: wantToGoSvg,
  iconSize: [30, 40],
  iconAnchor: [15, 38],
  popupAnchor: [0, -38],
});

const visitedPin = L.divIcon({
  className: "",
  html: visitedSvg,
  iconSize: [30, 40],
  iconAnchor: [15, 38],
  popupAnchor: [0, -38],
});

// the map is reused in different pages, so it only receives the places to show
function PlaceMap(props) {

  const { places } = props;

  // if the page doesn't send a center and zoom, I show all of Spain
  const center = props.center || [40.0, -3.7];
  const zoom = props.zoom || 6;

  return (
    // className lets a page make the map smaller, like the mini map in the details page
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} className={props.className}>
      {/* the map images come from OpenStreetMap. They ask to always show this credit */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* one pin for each place. Tapping the pin opens a small box with a link to the details */}
      {places.map((eachPlace) => {
        // turquoise if we've been there, coral if we want to go
        let pinIcon = wantToGoPin;
        if (eachPlace.visited === true) {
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
