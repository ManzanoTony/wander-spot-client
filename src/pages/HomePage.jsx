import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import service from "../services/index.services";
import { AuthContext } from "../context/auth.context";

import PlaceMap from "../components/PlaceMap";
import PlaceCard from "../components/PlaceCard";
import MapListToggle from "../components/MapListToggle";
import FilterPanel from "../components/FilterPanel";
import Loader from "../components/Loader";
import MapSearchBar from "../components/MapSearchBar";
import MessageDialog from "../components/MessageDialog";
import MapStyleButton from "../components/MapStyleButton";
import { InfoIcon, MailIcon } from "../components/NavIcons";

// here go the map, the list, the search bar and the filters
function HomePage() {

  const navigate = useNavigate();
  const location = useLocation();

  const { loggedUser } = useContext(AuthContext);

  const [places, setPlaces] = useState(null);

  // When I open a place this page closes and forgets everything. So I keep the list or map choice,
  // the filters and the scroll of the list in sessionStorage (it lasts until the tab is closed),
  // and when I come back I start from there
  const savedFeatures = sessionStorage.getItem("homeFeatures");

  // on phones I see the map or the list, "map" is what shows first
  const [view, setView] = useState(sessionStorage.getItem("homeView") || "map");

  // the filters. Empty means "no filter", so I get all the places
  const [filterType, setFilterType] = useState(sessionStorage.getItem("homeType") || "");
  const [filterFeatures, setFilterFeatures] = useState(savedFeatures ? JSON.parse(savedFeatures) : []);
  const [filterVisited, setFilterVisited] = useState(sessionStorage.getItem("homeVisited") || "");

  // every page in the history has its own location.key. Back brings me to the same one, so I keep what I had.
  // A new key means I came with the Map tab (or another link): then I show the map from the top
  useEffect(() => {
    if (location.key !== sessionStorage.getItem("homeKey")) {
      setView("map");
      sessionStorage.removeItem("homeScroll");
    }
    sessionStorage.setItem("homeKey", location.key);
  }, [location.key]);

  // every time the choice or a filter changes I save it
  useEffect(() => {
    sessionStorage.setItem("homeView", view);
  }, [view]);

  useEffect(() => {
    sessionStorage.setItem("homeType", filterType);
    sessionStorage.setItem("homeFeatures", JSON.stringify(filterFeatures)); // a list has to be saved as text
    sessionStorage.setItem("homeVisited", filterVisited);
  }, [filterType, filterFeatures, filterVisited]);

  // the filter panel is closed until I tap "Filters"
  const [showFilters, setShowFilters] = useState(false);

  // true while the list is scrolling, so the sand scroll bar shows
  const [isScrolling, setIsScrolling] = useState(false);

  // useRef keeps the timer between renders without showing anything on screen
  const scrollTimer = useRef(null);

  // the list box, so I can put its scroll back where it was
  const listRef = useRef(null);
  const scrollRestored = useRef(false);

  const handleListScroll = (e) => {
    setIsScrolling(true);

    // how far down the list I am, for when I come back from a place
    sessionStorage.setItem("homeScroll", e.target.scrollTop);

    // the timer starts again on every scroll, so the bar hides 1 second after the scrolling stops
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      setIsScrolling(false);
    }, 1000);
  };

  // where the map should fly after a search, and the message if nothing was found
  const [flyTarget, setFlyTarget] = useState(null);
  const [searchMessage, setSearchMessage] = useState(null);

  const handleSearch = async (text) => {
    setSearchMessage(null);

    // first I look in my own places by name
    let foundPlace = null;
    places.forEach((eachPlace) => {
      if (foundPlace === null && eachPlace.name.toLowerCase().includes(text.toLowerCase())) {
        foundPlace = eachPlace;
      }
    });

    if (foundPlace !== null) {
      setFlyTarget({ center: [foundPlace.latitude, foundPlace.longitude], zoom: 14 });
      setView("map");
      return;
    }

    // if it's not one of my places, Nominatim (OpenStreetMap) tells me where the town is
    try {
      const response = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: { q: text, format: "json", limit: 1 },
      });

      if (response.data.length === 0) {
        setSearchMessage("We couldn't find that place");
        return;
      }

      const result = response.data[0];
      setFlyTarget({ center: [Number(result.lat), Number(result.lon)], zoom: 15 });
      setView("map");
    } catch (error) {
      console.log(error);
      setSearchMessage("The search is not working right now, please try again later");
    }
  };

  // where I am, after I tap the locate button
  const [userPosition, setUserPosition] = useState(null);
  const [locationMessage, setLocationMessage] = useState(null);

  // "map" or "satellite", the map starts as the normal map
  const [mapStyle, setMapStyle] = useState("map");

  const handleLocate = () => {
    setSearchMessage(null);

    // very old browsers don't have it
    if (!navigator.geolocation) {
      setLocationMessage("Your browser can't share your location.");
      return;
    }

    // the browser asks for permission the first time, then calls one of these two functions
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const myPosition = [position.coords.latitude, position.coords.longitude];
        setUserPosition(myPosition);
        setFlyTarget({ center: myPosition, zoom: 14 });
        setView("map");
      },
      (error) => {
        console.log(error);
        // the code tells me why: 1 blocked in the browser, 2 off on the device, 3 too slow
        if (error.code === 1) {
          setLocationMessage("Location is blocked in your browser.");
        } else if (error.code === 2) {
          setLocationMessage("Location is turned off on your device or for this browser.");
        } else {
          setLocationMessage("We couldn't find your location in time. Please try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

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

      // been there / want to go is only for my own places, so with that filter on I only keep mine
      if (filterVisited !== "" && loggedUser) {
        const myPlaces = response.data.filter((eachPlace) => {
          return eachPlace.createdBy === loggedUser._id;
        });
        setPlaces(myPlaces);
      } else {
        setPlaces(response.data);
      }
    } catch (error) {
      console.log(error);
      navigate("/error");
    }
  };

  // I ask the backend again every time a filter changes
  useEffect(() => {
    getData();
  }, [filterType, filterFeatures, filterVisited]);

  // when the places are here the first time, the list goes back to where I was (only once,
  // so after a filter change it doesn't jump)
  useEffect(() => {
    if (places === null || scrollRestored.current === true) {
      return;
    }
    scrollRestored.current = true;

    const savedScroll = sessionStorage.getItem("homeScroll");
    if (savedScroll && listRef.current) {
      listRef.current.scrollTop = Number(savedScroll);
    }
  }, [places]);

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

  let countText = places.length + " places";
  if (places.length === 1) {
    countText = "1 place";
  }

  // on big screens the list covers the left part of the map. It's wider on bigger screens
  // (380, 420 or 460px, the same numbers as in glass.css), plus 24px of space around it
  let listCover = 0;
  if (window.innerWidth >= 1600) {
    listCover = 460 + 24;
  } else if (window.innerWidth >= 1200) {
    listCover = 420 + 24;
  } else if (window.innerWidth >= 900) {
    listCover = 380 + 24;
  }

  // the map moves half of that, so a place I fly to shows in the middle of the free part
  const flyOffsetX = listCover / 2;

  // is-scrolling shows the sand scroll bar (the style is in glass.css)
  let listClass = "home-list glass";
  if (isScrolling) {
    listClass = "home-list glass is-scrolling";
  }

  // the satellite photos are dark, so the glass gets whiter to keep the text easy to read
  let layoutClass = "home-layout show-" + view;
  if (mapStyle === "satellite") {
    layoutClass = layoutClass + " satellite-on";
  }

  return (
    // home-page lets the map use the full width, even on big screens
    <div className="home-page">
      {/* show-map or show-list tells the CSS what to show on phones. On big screens both show */}
      <div className={layoutClass}>
        {/* the map is the background, everything else floats on top of it */}
        <div className="home-map">
          <PlaceMap places={places} flyTarget={flyTarget} flyOffsetX={flyOffsetX} userPosition={userPosition} mapStyle={mapStyle} fitToPlaces={true} fitPaddingLeft={listCover} />
        </div>

        {/* shows where I am on the map */}
        <button className="locate-button" onClick={handleLocate} aria-label="Show where I am">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
            <path d="M12 2 L12 5 M12 19 L12 22 M2 12 L5 12 M19 12 L22 12" />
          </svg>
        </button>

        {/* Map / Satellite, just under the locate button */}
        <MapStyleButton mapStyle={mapStyle} setMapStyle={setMapStyle} className="map-style-button" />

        {/* one small row on top of the map: the search, the Filters button and, on phones, the Show list button */}
        <div className="home-toolbar">
          <MapSearchBar handleSearch={handleSearch} message={searchMessage} />

          <button className="ws-btn ws-btn--outline" onClick={() => setShowFilters(true)}>
            Filters
            {/* coral circle with the number of filters that are on */}
            {filterCount > 0 && <span className="filter-count">{filterCount}</span>}
          </button>

          <MapListToggle view={view} setView={setView} />
        </div>

        {locationMessage && (
          <MessageDialog message={locationMessage} handleClose={() => setLocationMessage(null)} />
        )}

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
        <div className={listClass} onScroll={handleListScroll} ref={listRef}>
          {places.length === 0 && <p>{emptyMessage}</p>}
          {places.length > 0 && <p className="home-count">{countText}</p>}

          {places.map((eachPlace) => {
            return <PlaceCard key={eachPlace._id} place={eachPlace} />;
          })}

          {/* the home page has no footer (the map fills the screen), so About and Contact are here */}
          <div className="home-list-links">
            <Link to="/about" className="pill-link">
              <InfoIcon />
              About
            </Link>
            <a href="mailto:hello@wanderspot.example" className="pill-link">
              <MailIcon />
              Contact
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
