import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import Reputation from "../shared/Reputation.jsx";
import useAutoRefresh from "../../hooks/useAutoRefresh.js";
import { apiFetch } from "../../api.js";
import { formatDate } from "../../utils/format.js";
import { daysFromToday } from "../offers/offerDates.js";
import "./Dashboard.css";

// Personal home page for logged-in users: what needs attention, what's
// coming up, and a summary of their activity.
function buildAttention(data, userId) {
  const items = [];
  data.activeRequests.forEach((r) => {
    if (r.status === "in progress" && r.helper) {
      items.push({
        key: `progress-${r._id}`,
        text: `${r.helper.displayName} is helping with “${r.title}.” Mark it completed when it's done.`,
        to: "/my-requests",
        label: "Update status",
      });
    } else if (!r.helper && daysFromToday(r.neededBy) <= 1) {
      items.push({
        key: `waiting-${r._id}`,
        text: `Still looking for help with “${r.title},” needed by ${formatDate(r.neededBy)}.`,
        to: `/requests/${r._id}`,
        label: "View request",
      });
    }
  });
  data.completedRequests.forEach((r) => {
    if (r.helper && !r.rating) {
      items.push({
        key: `thank-${r._id}`,
        text: `Thank ${r.helper.displayName} for helping with “${r.title}.”`,
        to: "/my-requests?tab=completed",
        label: "Say thanks",
      });
    }
  });
  data.claimed.forEach((o) => {
    const done = o.status === "completed" || daysFromToday(o.date) < 0;
    const gaveFeedback = o.feedback.some((f) => f.userId === userId);
    if (done && !gaveFeedback) {
      items.push({
        key: `feedback-${o._id}`,
        text: `How was “${o.title}” with ${o.offerer.displayName}? Leave feedback.`,
        to: "/my-claims",
        label: "Leave feedback",
      });
    }
  });
  data.myOffers.forEach((o) => {
    if (o.status === "full") {
      items.push({
        key: `full-${o._id}`,
        text: `“${o.title}” is full: ${o.claims.length} of ${o.spots} spots claimed.`,
        to: "/my-offers",
        label: "See who joined",
      });
    }
  });
  return items;
}

function buildUpcoming(data) {
  const trips = [
    ...data.claimed
      .filter((o) => o.status !== "completed" && daysFromToday(o.date) >= 0)
      .map((o) => ({
        key: `c-${o._id}`,
        date: o.date,
        title: o.title,
        detail: `Joining ${o.offerer.displayName} · ${o.availability}`,
        to: "/my-claims",
      })),
    ...data.myOffers
      .filter((o) => daysFromToday(o.date) >= 0)
      .map((o) => ({
        key: `o-${o._id}`,
        date: o.date,
        title: o.title,
        detail: `Your offer · ${o.claims.length} of ${o.spots} spots claimed`,
        to: "/my-offers",
      })),
  ];
  return trips.sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5);
}

function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    Promise.all([
      apiFetch("/api/profile"),
      apiFetch("/api/requests/mine"),
      apiFetch("/api/requests/mine?view=completed"),
      apiFetch("/api/offers/mine"),
      apiFetch("/api/offers/claimed"),
    ])
      .then(
        ([profile, activeRequests, completedRequests, myOffers, claimed]) => {
          setData({
            stats: profile.stats,
            activeRequests,
            completedRequests,
            myOffers,
            claimed,
          });
          setError("");
        },
      )
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useAutoRefresh(load);

  if (error && !data) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }
  if (!data) return <p role="status">Loading your dashboard…</p>;

  const attention = buildAttention(data, user._id);
  const upcoming = buildUpcoming(data);
  const stats = [
    { label: "Requests posted", value: data.stats.requestsPosted },
    { label: "People you helped", value: data.stats.peopleHelped },
    { label: "Offers shared", value: data.stats.offersShared },
    { label: "Spots claimed", value: data.stats.spotsClaimed },
  ];

  return (
    <section className="dashboard" aria-labelledby="dashboard-title">
      <div className="dashboard-header">
        <div>
          <h1 id="dashboard-title" className="page-title">
            Welcome back, {user.displayName}
          </h1>
          <p className="page-lede">
            Here is what&rsquo;s happening in your Quilt.
            <Reputation reputation={data.stats.reputation} />
          </p>
        </div>
        <div className="dashboard-actions">
          <Link to="/requests/new" className="btn btn-primary">
            Ask for help
          </Link>
          <Link to="/offers/new" className="btn btn-outline-primary">
            Offer help
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-panel dashboard-attention">
          <h2>Needs your attention</h2>
          {attention.length === 0 ? (
            <p className="dashboard-empty">You&rsquo;re all caught up.</p>
          ) : (
            <ul className="dashboard-list">
              {attention.map((item) => (
                <li key={item.key}>
                  <span>{item.text}</span>
                  <Link to={item.to} className="btn btn-sm btn-outline-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="dashboard-panel">
          <h2>Coming up</h2>
          {upcoming.length === 0 ? (
            <p className="dashboard-empty">
              No trips coming up. <Link to="/offers">Browse offers</Link> to
              join one.
            </p>
          ) : (
            <ul className="dashboard-list dashboard-upcoming">
              {upcoming.map((trip) => (
                <li key={trip.key}>
                  <span className="dashboard-date">
                    {formatDate(trip.date)}
                  </span>
                  <span>
                    <Link to={trip.to}>{trip.title}</Link>
                    <span className="dashboard-detail">{trip.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h2 className="dashboard-subtitle">Your activity</h2>
      <ul className="dashboard-stats">
        {stats.map((s) => (
          <li key={s.label}>
            <span className="dashboard-stat-value">{s.value}</span>
            <span className="dashboard-stat-label">{s.label}</span>
          </li>
        ))}
      </ul>

      <p className="dashboard-browse">
        <Link to="/requests">Browse open requests</Link> ·{" "}
        <Link to="/offers">Browse offers</Link> ·{" "}
        <Link to="/profile">Your profile</Link>
      </p>
    </section>
  );
}

Dashboard.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
  }).isRequired,
};

export default Dashboard;
