import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import service from "../services/index.services";
import PlaceMap from "../components/PlaceMap";
import PlaceCard from "../components/PlaceCard";
import Loader from "../components/Loader";

// only the places I added
function MyPlacesPage() {

  const navigate = useNavigate();

  const [places, setPlaces] = useState(null);

  const getData = async () => {
    try {
      const response = await service.get("/places/mine");
      setPlaces(response.data);
    } catch (error) {
      console.log(error);
      navigate("/error");
    }
  };

  useEffect(() => {
    getData();
  }, []);

  if (places === null) {
    return <Loader text="Unfolding your map..." />;
  }

  let countText = places.length + " places";
  if (places.length === 1) {
    countText = "1 place";
  }

  return (
    <div>
      <h1>My places</h1>

      {places.length === 0 && (
        <p>
          You haven't added any places yet. <Link to="/places/new">Add your first one</Link>
        </p>
      )}

      {/* the count is above the two columns, so the first card and the map start at the same height */}
      {places.length > 0 && <p className="my-places-count">{countText}</p>}

      {places.length > 0 && (
        <div className="my-places">
          {/* fitToPlaces: the map zooms to my pins instead of showing all of Spain */}
          <PlaceMap places={places} className="my-places-map" fitToPlaces={true} />

          <div className="my-places-list">
            {places.map((eachPlace) => {
              return <PlaceCard key={eachPlace._id} place={eachPlace} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default MyPlacesPage;
