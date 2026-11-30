import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import service from "../services/index.services";

import PlaceMap from "../components/PlaceMap";
import Loader from "../components/Loader";

// here go the map, the list, the search bar and the filters
function HomePage() {

  const navigate = useNavigate();

  const [places, setPlaces] = useState(null);

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      // public route, so it works even if nobody is logged in
      const response = await service.get("/places");
      setPlaces(response.data);
    } catch (error) {
      console.log(error);
      navigate("/error");
    }
  };

  // while I wait for the backend I show the loader
  if (places === null) {
    return <Loader />;
  }

  return (
    // home-page lets the map use the full width, even on big screens
    <div className="home-page">
      <PlaceMap places={places} />
    </div>
  );
}

export default HomePage;
