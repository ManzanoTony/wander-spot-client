import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import service from "../services/index.services";

import PlaceMap from "../components/PlaceMap";
import PlaceCard from "../components/PlaceCard";
import MapListToggle from "../components/MapListToggle";
import FilterPanel from "../components/FilterPanel";
import Loader from "../components/Loader";

// here go the map, the list, the search bar and the filters
function HomePage() {

  const navigate = useNavigate();

  const [places, setPlaces] = useState(null);

  // on phones I see the map or the list, "map" is what shows first
  // it lives here in the page, so the choice stays when the phone rotates 
  const [view, setView] = useState("map");

  // the filters. Empty means "no filter", so I get all the places
  const [filterType, setFilterType] = useState("");
  const [filterFeatures, setFilterFeatures] = useState([]);
  const [filterVisited, setFilterVisited] = useState("");

  // the filter panel is closed until I tap "Filters"
  const [showFilters, setShowFilters] = useState(false);

  // I ask the backend again every time a filter changes
  useEffect(() => {
    getData();
  }, [filterType, filterFeatures, filterVisited]);

  const getData = async () => {

    const params = {};
    if (filterType !== "") {
      params.type = filterType;
    }
    if (filterFeatures.length > 0) {
      params.features = filterFeatures.join(","); // my backend wants them separated by commas
    }
    if (filterVisited !== "") {
      params.visited = filterVisited;
    }

    try {
      // public route, so it works even if nobody is logged in
      const response = await service.get("/places", { params: params });
      setPlaces(response.data);
    } catch (error) {
      console.log(error);
      navigate("/error");
    }
  };

  // while I wait for the backend the first time I show the loader
  if (places === null) {
    return <Loader />;
  }

  // how many filters are on, to show it on the button: "Filters (2)"
  let filterCount = filterFeatures.length;
  if (filterType !== "") {
    filterCount = filterCount + 1;
  }
  if (filterVisited !== "") {
    filterCount = filterCount + 1;
  }

  // the message when there are no places depends on the filters
  let emptyMessage = "No places yet. Add the first one!";
  if (filterCount > 0) {
    emptyMessage = "No places match these filters";
  }

  return (
    // home-page lets the map use the full width, even on big screens
    <div className="home-page">
      {/* one small row on top: the Filters button and, on phones, the Map / List buttons */}
      <div className="home-toolbar">
        <button className="ws-btn ws-btn--outline" onClick={() => setShowFilters(true)}>
          Filters
          {/* coral circle with the number of filters that are on */}
          {filterCount > 0 && <span className="filter-count">{filterCount}</span>}
        </button>

        <MapListToggle view={view} setView={setView} />
      </div>

      {showFilters && (
        <FilterPanel
          filterType={filterType}
          setFilterType={setFilterType}
          filterFeatures={filterFeatures}
          setFilterFeatures={setFilterFeatures}
          filterVisited={filterVisited}
          setFilterVisited={setFilterVisited}
          closePanel={() => setShowFilters(false)}
        />
      )}

      {/* show-map or show-list tells the CSS what to show on phones. On big screens both show */}
      <div className={"home-layout show-" + view}>
        <div className="home-list">
          {places.length === 0 && <p>{emptyMessage}</p>}

          {places.map((eachPlace) => {
            return <PlaceCard key={eachPlace._id} place={eachPlace} />;
          })}
        </div>

        <div className="home-map">
          <PlaceMap places={places} />
        </div>
      </div>
    </div>
  );
}

export default HomePage;
