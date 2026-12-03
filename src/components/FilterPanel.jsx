import { useContext } from "react";
import { AuthContext } from "../context/auth.context";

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

  const { loggedUser } = useContext(AuthContext);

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

      {/* the counter only shows when I picked something */}
      <label>
        Features{filterFeatures.length > 0 && <span className="chip-count"> · {filterFeatures.length} selected</span>}
      </label>
      <p className="field-help">Tap to show only places that have them</p>
      {/* each feature is a glass chip I can tap. Inside it's still a real checkbox (hidden) */}
      <div className="chip-list">
        {allFeatures.map((eachFeature) => {
          return (
            <label key={eachFeature} className="chip-option">
              <input
                className="chip-input"
                type="checkbox"
                value={eachFeature}
                checked={filterFeatures.includes(eachFeature)}
                onChange={handleFeatureChange}
              />
<svg className="chip-plus" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5 L12 19 M5 12 L19 12" />
              </svg>
              <svg className="chip-check" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5 L10 17 L19 7" />
              </svg>
              {eachFeature}
            </label>
          );
        })}
      </div>

      {/* been there / want to go is only for my own places, so this filter only shows when I'm logged in
          and it only keeps my places (HomePage).
          One glass pill with 3 parts. Inside they are real radio buttons (hidden) */}
      {loggedUser && <label>Visited:</label>}
      {loggedUser && (
        <div className="segmented" role="radiogroup" aria-label="Visited">
          <label className="segment">
            <input className="segment-input" type="radio" name="visited" value="" checked={filterVisited === ""} onChange={handleVisitedChange} />
            All
          </label>
          <label className="segment">
            <input className="segment-input" type="radio" name="visited" value="true" checked={filterVisited === "true"} onChange={handleVisitedChange} />
            Been there
          </label>
          <label className="segment">
            <input className="segment-input" type="radio" name="visited" value="false" checked={filterVisited === "false"} onChange={handleVisitedChange} />
            Want to go
          </label>
        </div>
      )}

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
