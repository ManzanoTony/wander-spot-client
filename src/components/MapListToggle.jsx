import { ListIcon } from "./NavIcons";

// the Show list button on phones. The map is what shows first, so one button is enough:
// tap it to see the list, tap it again (or the Map tab in the BottomNav) to see the map
// HomePage keeps the choice, this component only changes it
function MapListToggle(props) {

  const { view, setView } = props;

  // while the list shows, the button is full turquoise and says Hide list
  let listClass = "ws-btn ws-btn--outline";
  let buttonText = "Show list";
  if (view === "list") {
    listClass = "ws-btn";
    buttonText = "Hide list";
  }

  const handleToggle = () => {
    if (view === "list") {
      setView("map");
    } else {
      setView("list");
    }
  };

  return (
    <div className="map-list-toggle">
      <button className={listClass} onClick={handleToggle}>
        <ListIcon />
        {buttonText}
      </button>
    </div>
  );
}

export default MapListToggle;
