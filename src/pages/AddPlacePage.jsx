import { useState } from "react";
import { useNavigate } from "react-router-dom";
import service from "../services/index.services";
import PlaceForm from "../components/PlaceForm";

// form to add a new place, with the map to drop the pin
function AddPlacePage() {

  const navigate = useNavigate();

  const [errorMessage, setErrorMessage] = useState(null);
  const emptyPlace = {
    name: "",
    type: "",
    description: "",
    features: [],
    visited: false,
    latitude: null,
    longitude: null,
    imageUrl: "",
  };

  const handleSave = async (body) => {
    try {
      const response = await service.post("/places", body);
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
    <div>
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
