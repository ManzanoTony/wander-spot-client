import { useEffect, useState } from "react";
import loaderImg from "../assets/wanderspot-loader-glass.svg";

// shows my wanderspot spinner while loading data from the server, in the middle of the free space.
// props.text is a fun line for each page ("Driving to your happy places..."), there is a default one.
// props.fullScreen: when the whole app is starting (no top bar yet), it uses the whole screen
function Loader(props) {

  // after 4 seconds I add a second line: the server on Vercel sleeps when nobody uses it,
  // and waking it up can take a few seconds, so people know it's not broken
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSlow(true);
    }, 4000);

    // if the data arrives before, the loader closes and the timer stops
    return () => {
      clearTimeout(timer);
    };
  }, []);

  let text = "Packing the camper...";
  if (props.text) {
    text = props.text;
  }

  let loaderClass = "loader";
  if (props.fullScreen) {
    loaderClass = "loader loader--full";
  }

  return (
    // role="status": screen readers read the text out loud
    <div className={loaderClass} role="status">
      {/* the camper sits on a round glass disc, like a big glass button, so it floats over the background */}
      <div className="loader-disc">
        <img src={loaderImg} alt="" />
      </div>
      <p className="loader-text">{text}</p>
      {isSlow && <p className="loader-slow">The server is waking up, we're almost there</p>}
    </div>
  );
}

export default Loader;
