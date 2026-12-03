import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import service from "../services/index.services";
import PlaceForm from "../components/PlaceForm";
import BackButton from "../components/BackButton";
import { ToastContext } from "../context/toast.context";

// form to add a new place, with the map to drop the pin
function AddPlacePage() {

  const navigate = useNavigate();
  const { showToast } = useContext(ToastContext);

  const [errorMessage, setErrorMessage] = useState(null);
  const emptyPlace = {
    name: "",
    type: "",
    description: "",
    features: [],
    visited: false,
    latitude: null,
    longitude: null,
    images: [],
  };

  const handleSave = async (body) => {
    try {
      const response = await service.post("/places", body);
      showToast("Place saved");
      navigate(`/places/${response.data._id}`);
    } catch (error) {
      console.log(error);
      if (error.response && error.response.status === 400) {
        setErrorMessage(error.response.data.message);
      } else {
        navigate("/error");
      }
    }
  };

  return (
    <div className="place-form-wrapper">
      <BackButton />
      <h1>Add a place</h1>
      <PlaceForm
        place={emptyPlace}
        handleSave={handleSave}
        errorMessage={errorMessage}
        buttonText="Save place"
      />
    </div>
  );
}

export default AddPlacePage;
