// small box with a message and an OK button. It uses the same style as ConfirmDialog
function MessageDialog(props) {

  const { message, handleClose } = props;

  return (
    <div className="confirm-backdrop">
      <div className="confirm-box">
        <p>{message}</p>

        <div className="confirm-buttons">
          <button className="ws-btn" onClick={handleClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

export default MessageDialog;
