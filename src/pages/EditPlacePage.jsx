import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { ToastContext } from "../context/toast.context";
import service from "../services/index.services";
import PlaceForm from "../components/PlaceForm";
import BackButton from "../components/BackButton";
import Loader from "../components/Loader";

//  same form as add place, filled with the place data
function EditPlacePage() {

  const navigate = useNavigate();

  const { placeId } = useParams();

  const { loggedUser } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const [place, setPlace] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const getData = async () => {
    try {
      const response = await service.get(`/places/${placeId}`);

      // if it's not my place I go back to its details
      if (response.data.createdBy._id !== loggedUser._id) {
        navigate(`/places/${placeId}`);
        return;
      }

      setPlace(response.data);
    } catch (error) {
      console.log(error);
      if (error.response && (error.response.status === 400 || error.response.status === 404)) {
        navigate("/not-found");
      } else {
        navigate("/error");
      }
    }
  };

  useEffect(() => {
    getData();
  }, [placeId]);

  const handleSave = async (body) => {
    try {
      await service.put(`/places/${placeId}`, body);
      showToast("Changes saved");
      navigate(`/places/${placeId}`);
    } catch (error) {
      console.log(error);
      if (error.response && error.response.status === 400) {
        setErrorMessage(error.response.data.message);
      } else {
        navigate("/error");
      }
    }
  };

  // the form takes its starting values only once, so it waits until the place is here
  if (place === null) {
    return <Loader text="Parking at this spot..." />;
  }

  // a place can be saved without a description, but the textarea needs at least ""
  let description = "";
  if (place.description) {
    description = place.description;
  }

  const startPlace = {
    name: place.name,
    type: place.type,
    description: description,
    features: place.features,
    visited: place.visited,
    latitude: place.latitude,
    longitude: place.longitude,
    images: place.images, // the photos it already has, so I can keep them, remove some or add more
  };

  return (
    <div className="place-form-wrapper">
      <BackButton />
      <h1>Edit place</h1>
      <PlaceForm
        place={startPlace}
        handleSave={handleSave}
        errorMessage={errorMessage}
        buttonText="Save changes"
      />
    </div>
  );
}

export default EditPlacePage;
