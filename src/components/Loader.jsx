import loaderImg from "../assets/wanderspot-loader-glass.svg";

// shows my wanderspot spinner while loading data from the server
function Loader() {
  return (
    <div className="loader">
      <img src={loaderImg} alt="Loading..." width="120" />
    </div>
  );
}

export default Loader;
