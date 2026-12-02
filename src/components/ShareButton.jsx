import { useState } from "react";
import MessageDialog from "./MessageDialog";

// shares the link of this page. Phones open their own share menu, computers copy the link
function ShareButton(props) {

  const { placeName } = props;

  const [copiedText, setCopiedText] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleShare = async () => {
    const pageUrl = window.location.href;

    // phones, iPad and Safari have the share menu (WhatsApp, Messages, Mail...)
    if (navigator.share) {
      try {
        await navigator.share({
          title: placeName,
          text: "Look at this place on WanderSpot: " + placeName,
          url: pageUrl,
        });
      } catch (error) {
        // closing the menu without sharing is not a real error, so I only log it
        console.log(error);
      }
      return;
    }

    // no share menu, so I copy the link and show "Link copied" for 2 seconds
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopiedText("Link copied");
      setTimeout(() => {
        setCopiedText(null);
      }, 2000);
    } catch (error) {
      console.log(error);
      setErrorMessage("We couldn't copy the link.");
    }
  };

  return (
    <div className="share-row">
      {/* a glass pill, the same as the other pills of the app */}
      <button className="pill-link" type="button" onClick={handleShare}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3 L12 15 M7 8 L12 3 L17 8" />
          <path d="M5 12 L5 20 L19 20 L19 12" />
        </svg>
        Share
      </button>

      {copiedText && <span className="share-copied">{copiedText}</span>}

      {errorMessage && (
        <MessageDialog message={errorMessage} handleClose={() => setErrorMessage(null)} />
      )}
    </div>
  );
}

export default ShareButton;
