// small box that asks "are you sure?" before deleting something
function ConfirmDialog(props) {

  const { message, handleConfirm, handleCancel } = props;

  return (
    <div className="confirm-backdrop">
      <div className="confirm-box">
        <p>{message}</p>

        <div className="confirm-buttons">
          <button className="ws-btn ws-btn--outline" onClick={handleCancel}>
            Cancel
          </button>
          <button className="ws-btn ws-btn--danger" onClick={handleConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
