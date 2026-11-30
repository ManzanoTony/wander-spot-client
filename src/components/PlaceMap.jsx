import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";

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
        return (
          <Marker key={eachPlace._id} position={[eachPlace.latitude, eachPlace.longitude]}>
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
