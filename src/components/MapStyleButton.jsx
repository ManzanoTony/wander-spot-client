// round button that switches the map between the normal map and the satellite photos
// the page keeps mapStyle and sends it to PlaceMap, this button only changes it
function MapStyleButton(props) {

  const { mapStyle, setMapStyle, className } = props;

  const handleClick = () => {
    if (mapStyle === "map") {
      setMapStyle("satellite");
    } else {
      setMapStyle("map");
    }
  };

  // the text says what happens when I tap it
  let buttonText = "Show satellite view";
  if (mapStyle === "satellite") {
    buttonText = "Show map view";
  }

  return (
    <button type="button" className={className} onClick={handleClick} aria-label={buttonText} title={buttonText}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 L21 8 L12 13 L3 8 Z" />
        <path d="M3 13 L12 18 L21 13" />
      </svg>
    </button>
  );
}

export default MapStyleButton;
