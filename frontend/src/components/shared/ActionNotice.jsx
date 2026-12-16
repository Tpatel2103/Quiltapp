import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import "./ActionNotice.css";

// Confirmation shown after an action, with an optional detail line and a next step.
function ActionNotice({
  title,
  children,
  linkTo,
  linkLabel,
  actionLabel,
  onAction,
  onDismiss,
}) {
  return (
    <div className="action-notice" role="status">
      <div className="action-notice-body">
        <p className="action-notice-title">{title}</p>
        {children}
      </div>
      <div className="action-notice-actions">
        {linkTo && (
          <Link to={linkTo} className="btn btn-primary btn-sm">
            {linkLabel}
          </Link>
        )}
        {onAction && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={onDismiss}
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

ActionNotice.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
  linkTo: PropTypes.string,
  linkLabel: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
  onDismiss: PropTypes.func,
};

export default ActionNotice;
