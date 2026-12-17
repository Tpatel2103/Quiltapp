import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MyOfferItem from "./MyOfferItem.jsx";
import HelperPatches from "./HelperPatches.jsx";
import ActionNotice from "../shared/ActionNotice.jsx";
import useAutoRefresh from "../../hooks/useAutoRefresh.js";
import useAuth from "../../hooks/useAuth.js";
import { apiFetch } from "../../api.js";
import { markSeen } from "../../utils/lastSeen.js";
import "./MyOffersPage.css";

// Manage your own offers — owned by Trupal Jageshkumar Patel
const TABS = [
  { id: "current", label: "Current", url: "/api/offers/mine" },
  { id: "past", label: "Past", url: "/api/offers/mine?view=past" },
];

function MyOffersPage() {
  const { user } = useAuth();

  // Opening this page clears its notification badge.
  useEffect(() => {
    if (user) markSeen(user._id, "offers");
  }, [user]);
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [tab, setTab] = useState(
    TABS.some((t) => t.id === requestedTab) ? requestedTab : "current",
  );
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const { url } = TABS.find((t) => t.id === tab);
    apiFetch(url)
      .then((data) => {
        if (!active) return;
        setItems(data);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, reloadKey]);

  const reload = () => setReloadKey((n) => n + 1);

  // Quietly pick up changes other people make (new claims, feedback).
  const refresh = useCallback(() => {
    const { url } = TABS.find((t) => t.id === tab);
    apiFetch(url)
      .then(setItems)
      .catch(() => {});
  }, [tab]);
  useAutoRefresh(refresh);

  function showTab(id) {
    setTab(id);
    setNotice(null);
    setQuery("");
  }

  async function handleStatusChange(offer, status) {
    try {
      await apiFetch(`/api/offers/${offer._id}/status`, {
        method: "PATCH",
        body: { status },
      });
      reload();
      if (status === "completed") {
        setNotice({
          title: `“${offer.title}” is completed.`,
          text: "It moved to Past offers, where feedback from people who joined will appear.",
          actionLabel: "View past offers",
          tab: "past",
        });
      }
    } catch (err) {
      setError(err.message);
    }
  }

  // Ken Yong Code Review: This is jsut a suggestion, nothing wrong.
  // May be we can consider using a custom confirmation dialog instead of window.confirm().
  // This will give you more control over the styling and make the delete confirmation
  // feel more consistent with the rest of the application. Again, you did a good job!

  async function handleDelete(offer) {
    if (!window.confirm(`Delete “${offer.title}”? This can't be undone.`))
      return;
    try {
      await apiFetch(`/api/offers/${offer._id}`, { method: "DELETE" });
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = items.filter((o) =>
    o.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <section>
      <div className="my-offers-page-header">
        <div>
          <h1 className="page-title">My offers</h1>
          <p className="page-lede">
            See who claimed a spot, mark offers full or completed, and read the
            feedback you received.
          </p>
        </div>
        <Link to="/offers/new" className="btn btn-primary">
          Offer help
        </Link>
      </div>

      <HelperPatches key={reloadKey} />

      <div className="my-offers-page-tabs" role="group" aria-label="Show">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn ${tab === t.id ? "btn-primary" : "btn-outline-primary"}`}
            aria-pressed={tab === t.id}
            onClick={() => showTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <ActionNotice
          title={notice.title}
          actionLabel={notice.actionLabel}
          onAction={() => showTab(notice.tab)}
          onDismiss={() => setNotice(null)}
        >
          <p>{notice.text}</p>
        </ActionNotice>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="my-offers-page-search">
          <label htmlFor="my-offers-search" className="form-label">
            Find an offer
          </label>
          <input
            id="my-offers-search"
            type="search"
            className="form-control"
            placeholder="Search by title"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}

      {loading && <p role="status">Loading…</p>}
      {!loading && items.length === 0 && (
        <p className="my-offers-page-empty">
          {tab === "current"
            ? "You have no active offers. Post one when you're making a trip."
            : "Offers you mark completed will show up here."}
        </p>
      )}

      {!loading && items.length > 0 && visible.length === 0 && (
        <p className="my-offers-page-empty">No offers match “{query}”.</p>
      )}

      <ul className="my-offers-page-list">
        {!loading &&
          visible.map((offer) => (
            <li key={offer._id}>
              <MyOfferItem
                offer={offer}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            </li>
          ))}
      </ul>
    </section>
  );
}

MyOffersPage.propTypes = {};

export default MyOffersPage;
