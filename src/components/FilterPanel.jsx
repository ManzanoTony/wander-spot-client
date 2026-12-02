// the panel that opens when I tap "Filters" on the home page
// HomePage keeps the filters, this component only shows them and changes them
function FilterPanel(props) {

  const {
    filterType,
    setFilterType,
    filterFeatures,
    setFilterFeatures,
    filterVisited,
    setFilterVisited,
    closePanel,
  } = props;

  // the same types and features as in my Place model
  const allTypes = ["beach", "lake", "river", "campsite", "overnight parking", "nature spot", "viewpoint"];
  const allFeatures = [
    "dog friendly", "nudist", "overnight allowed", "drinking water", "toilets", "showers", "shade",
    "free", "electricity", "grey water dump", "black water dump", "good phone signal", "wifi", "supermarket nearby",
  ];

  const handleTypeChange = (e) => setFilterType(e.target.value);

  // I can choose many features. If the box gets ticked I add it, if not I take it out
  const handleFeatureChange = (e) => {
    const feature = e.target.value;
    if (e.target.checked) {
      setFilterFeatures([...filterFeatures, feature]);
    } else {
      const newFeatures = filterFeatures.filter((eachFeature) => eachFeature !== feature);
      setFilterFeatures(newFeatures);
    }
  };

  // "" is all places, "true" is been there, "false" is want to go
  const handleVisitedChange = (e) => setFilterVisited(e.target.value);

  // takes all the filters off and closes the panel, like Apply
  const handleClear = () => {
    setFilterType("");
    setFilterFeatures([]);
    setFilterVisited("");
    closePanel();
  };

  return (
    <div className="filter-panel">
      <h2>Filters</h2>

      <label>Type:</label>
      <select className="ws-select" value={filterType} onChange={handleTypeChange}>
        <option value="">All types</option>
        {allTypes.map((eachType) => {
          return (
            <option key={eachType} value={eachType}>
              {eachType}
            </option>
          );
        })}
      </select>

      <label>Features:</label>
      <div className="filter-features">
        {allFeatures.map((eachFeature) => {
          return (
            <label key={eachFeature} className="filter-check">
              <input
                type="checkbox"
                value={eachFeature}
                checked={filterFeatures.includes(eachFeature)}
                onChange={handleFeatureChange}
              />
              {eachFeature}
            </label>
          );
        })}
      </div>

      <label>Visited:</label>
      <div className="filter-visited">
        <label className="filter-check">
          <input type="radio" name="visited" value="" checked={filterVisited === ""} onChange={handleVisitedChange} />
          all places
        </label>
        <label className="filter-check">
          <input type="radio" name="visited" value="true" checked={filterVisited === "true"} onChange={handleVisitedChange} />
          been there
        </label>
        <label className="filter-check">
          <input type="radio" name="visited" value="false" checked={filterVisited === "false"} onChange={handleVisitedChange} />
          want to go
        </label>
      </div>

      <div className="filter-buttons">
        <button className="ws-btn ws-btn--outline" onClick={handleClear}>
          Clear
        </button>
        <button className="ws-btn" onClick={closePanel}>
          Apply
        </button>
      </div>
    </div>
  );
}

export default FilterPanel;
