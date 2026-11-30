import { useEffect, useRef, useState } from "react";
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

  // true while the list is scrolling, so the sand scroll bar shows
  const [isScrolling, setIsScrolling] = useState(false);

  // useRef keeps the timer between renders without showing anything on screen
  const scrollTimer = useRef(null);

  const handleListScroll = () => {
    setIsScrolling(true);

    // the timer starts again on every scroll, so the bar hides 1 second after the scrolling stops
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      setIsScrolling(false);
    }, 1000);
  };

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

  // is-scrolling shows the sand scroll bar (the style is in glass.css)
  let listClass = "home-list glass";
  if (isScrolling) {
    listClass = "home-list glass is-scrolling";
  }

  return (
    // home-page lets the map use the full width, even on big screens
    <div className="home-page">
      {/* show-map or show-list tells the CSS what to show on phones. On big screens both show */}
      <div className={"home-layout show-" + view}>
        {/* the map is the background, everything else floats on top of it */}
        <div className="home-map">
          <PlaceMap places={places} />
        </div>

        {/* one small row on top of the map: the Filters button and, on phones, the Map / List buttons */}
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

        {/* the list floats on the map as a glass panel */}
        <div className={listClass} onScroll={handleListScroll}>
          {places.length === 0 && <p>{emptyMessage}</p>}

          {places.map((eachPlace) => {
            return <PlaceCard key={eachPlace._id} place={eachPlace} />;
          })}
        </div>
      </div>
    </div>
  );
}

export default HomePage;
