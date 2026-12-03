import { useState } from "react";

// search box on top of the map. It only searches when I press Enter or the button.
// A page can put an extra button between the box and Search (props.children), like Use my location in the form
function MapSearchBar(props) {

  const { handleSearch, message } = props;

  const [searchText, setSearchText] = useState("");

  const handleSearchTextChange = (e) => setSearchText(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (searchText.trim() === "") {
      return;
    }

    handleSearch(searchText.trim());
  };

  return (
    <form className="map-search" onSubmit={handleSubmit}>
      <input
        className="ws-input"
        type="search"
        name="search"
        placeholder="Town or place name"
        value={searchText}
        onChange={handleSearchTextChange}
      />
      {props.children}
      <button className="ws-btn" type="submit">Search</button>

      {message && <p className="map-search-message">{message}</p>}
    </form>
  );
}

export default MapSearchBar;
