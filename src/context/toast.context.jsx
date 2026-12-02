import { createContext, useRef, useState } from "react";

// a small "Saved!" message that slides up from the bottom for 2.5 seconds.
// It works like the AuthContext: any page can call showToast("Place saved")
const ToastContext = createContext();

function ToastWrapper(props) {

  const [message, setMessage] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);

  // the timers, so a new message can stop the old one
  const leaveTimer = useRef(null);
  const hideTimer = useRef(null);

  const showToast = (text) => {
    clearTimeout(leaveTimer.current);
    clearTimeout(hideTimer.current);

    setMessage(text);
    setIsLeaving(false);

    // after 2.5 seconds it slides out (0.26s), then it's gone
    leaveTimer.current = setTimeout(() => {
      setIsLeaving(true);
    }, 2500);
    hideTimer.current = setTimeout(() => {
      setMessage(null);
    }, 2760);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {props.children}

      {/* role="status" makes screen readers read the message out loud */}
      {message && (
        <div className={isLeaving ? "ws-toast ws-toast--leaving" : "ws-toast"} role="status">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 L10 17 L19 7" />
          </svg>
          {message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export { ToastContext, ToastWrapper };
