import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import service from "../services/index.services";
import PlaceMap from "../components/PlaceMap";
import PlaceCard from "../components/PlaceCard";
import Loader from "../components/Loader";

// only the places I added
function MyPlacesPage() {

  const navigate = useNavigate();
  const location = useLocation();

  const [places, setPlaces] = useState(null);

  // the place whose card has the mouse over it, so the map can highlight its pin (null = none)
  const [hoveredPlaceId, setHoveredPlaceId] = useState(null);

  // I remember how far down the page I am, so Back from a place (or deleting one) brings me to the same card.
  // Same idea as the home list: Back keeps the same location.key, a new key (the menu tab) starts at the top
  const scrollRestored = useRef(false);

  useEffect(() => {
    const backAfterDelete = sessionStorage.getItem("restoreListScroll") === "yes";
    if (location.key !== sessionStorage.getItem("myPlacesKey") && backAfterDelete === false) {
      sessionStorage.removeItem("myPlacesScroll");
    }
    sessionStorage.setItem("myPlacesKey", location.key);
    sessionStorage.removeItem("restoreListScroll");

    // the list page I'm on, so deleting a place brings me back here
    sessionStorage.setItem("lastListPage", "/my-places");

    const saveScroll = () => {
      sessionStorage.setItem("myPlacesScroll", window.scrollY);
    };
    window.addEventListener("scroll", saveScroll);

    return () => {
      window.removeEventListener("scroll", saveScroll);
    };
  }, [location.key]);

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

  // when my places are on the screen, the page goes back to where I was (only once)
  useEffect(() => {
    if (places === null || scrollRestored.current === true) {
      return;
    }
    scrollRestored.current = true;

    const savedScroll = sessionStorage.getItem("myPlacesScroll");
    if (savedScroll) {
      window.scrollTo({ top: Number(savedScroll), behavior: "instant" });
    }
  }, [places]);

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
          <PlaceMap places={places} className="my-places-map" fitToPlaces={true} hoveredPlaceId={hoveredPlaceId} />

          <div className="my-places-list">
            {places.map((eachPlace) => {
              return (
                <PlaceCard
                  key={eachPlace._id}
                  place={eachPlace}
                  onHover={setHoveredPlaceId}
                  onLeave={() => setHoveredPlaceId(null)}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default MyPlacesPage;
