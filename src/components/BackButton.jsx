import { useLocation, useNavigate } from "react-router-dom";
import { BackIcon } from "./NavIcons";

// the glass "< Back" pill. It goes to the page I came from.
// If I opened the page from a shared link there is no page before,
// React Router calls that first page "default", so then I go to the map
function BackButton(props) {

  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key === "default") {
      navigate("/");
    } else {
      navigate(-1);
    }
  };

  // the page can give an extra class, to place the button in its layout
  let buttonClass = "pill-link back-pill";
  if (props.className) {
    buttonClass = buttonClass + " " + props.className;
  }

  return (
    <button className={buttonClass} type="button" onClick={handleBack}>
      <BackIcon />
      Back
    </button>
  );
}

export default BackButton;
