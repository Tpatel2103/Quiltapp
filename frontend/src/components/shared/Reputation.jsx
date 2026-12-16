import PropTypes from "prop-types";
import "./Reputation.css";

// Average rating someone has received, shown next to their name.
function Reputation({ reputation }) {
  if (!reputation) {
    return <span className="reputation reputation-new">New member</span>;
  }
  const label = `Rated ${reputation.stars} out of 5 from ${reputation.count} ${
    reputation.count === 1 ? "rating" : "ratings"
  }`;
  return (
    <span className="reputation" title={label}>
      <span aria-hidden="true">★ {reputation.stars}</span>
      <span className="reputation-count" aria-hidden="true">
        ({reputation.count})
      </span>
      <span className="visually-hidden">{label}</span>
    </span>
  );
}

Reputation.propTypes = {
  reputation: PropTypes.shape({
    stars: PropTypes.number.isRequired,
    count: PropTypes.number.isRequired,
  }),
};

export default Reputation;
