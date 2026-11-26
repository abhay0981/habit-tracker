// Alert.jsx - Reusable component for showing success and error messages

function Alert({ type, message, onClose }) {
  if (!message) return null;

  // type can be 'success', 'danger', 'warning', 'info'
  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role="alert">
      {message}
      {onClose && (
        <button
          type="button"
          className="btn-close"
          onClick={onClose}
          aria-label="Close"
        />
      )}
    </div>
  );
}

export default Alert;
