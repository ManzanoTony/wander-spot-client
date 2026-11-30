// the two buttons to see the places on the map or as a list (only on phones)
// HomePage keeps the choice, this component only tells it which button I tapped
function MapListToggle(props) {

  const { view, setView } = props;

  // the button that is chosen gets the full turquoise style, the other one only the outline
  let mapClass = "ws-btn ws-btn--outline";
  let listClass = "ws-btn ws-btn--outline";
  if (view === "map") {
    mapClass = "ws-btn";
  } else {
    listClass = "ws-btn";
  }

  return (
    <div className="map-list-toggle">
      <button className={mapClass} onClick={() => setView("map")}>
        Map
      </button>
      <button className={listClass} onClick={() => setView("list")}>
        List
      </button>
    </div>
  );
}

export default MapListToggle;
