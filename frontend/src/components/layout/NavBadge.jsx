import PropTypes from "prop-types";
import "./NavBadge.css";

// Count of new activity shown next to a navigation link.
function NavBadge({ count }) {
  if (!count) return null;
  return (
    <span className="nav-badge">
      {count > 9 ? "9+" : count}
      <span className="visually-hidden">
        {" "}
        new {count === 1 ? "update" : "updates"}
      </span>
    </span>
  );
}

NavBadge.propTypes = {
  count: PropTypes.number,
};

export default NavBadge;
