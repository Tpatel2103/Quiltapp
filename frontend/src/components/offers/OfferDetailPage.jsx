import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import ActionNotice from "../shared/ActionNotice.jsx";
import CopyLinkButton from "../shared/CopyLinkButton.jsx";
import Reputation from "../shared/Reputation.jsx";
import useAuth from "../../hooks/useAuth.js";
import { apiFetch } from "../../api.js";
import { CATEGORY_PATCH } from "../../constants.js";
import { formatDate, endSentence } from "../../utils/format.js";
import "./OfferDetailPage.css";

// One offer on its own page, with a shareable link — owned by Trupal
function OfferDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [offer, setOffer] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch(`/api/offers/${id}/details`)
      .then((data) => {
        setOffer(data);
        setError("");
      })
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function changeSpot(method) {
    setBusy(true);
    setNotice("");
    try {
      await apiFetch(`/api/offers/${id}/claim`, { method });
      setNotice(method === "POST" ? "claimed" : "released");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!offer) {
    return error ? (
      <div className="alert alert-danger" role="alert">
        {error} <Link to="/offers">Back to offers</Link>
      </div>
    ) : (
      <p role="status">Loading offer…</p>
    );
  }

  const isOwner = user && offer.offerer._id === user._id;
  const spotsLeft = offer.spots - offer.claims.length;
  const patch = CATEGORY_PATCH[offer.category] || "patch-stone";

  let action;
  if (!user) {
    action = (
      <Link
        to="/login"
        state={{ from: location.pathname }}
        className="btn btn-primary"
      >
        Log in to claim a spot
      </Link>
    );
  } else if (isOwner) {
    action = (
      <div className="offer-detail-actions">
        {offer.status !== "completed" && (
          <Link to={`/offers/${offer._id}/edit`} className="btn btn-primary">
            Edit offer
          </Link>
        )}
        <Link to="/my-offers" className="btn btn-outline-primary">
          Manage in My offers
        </Link>
      </div>
    );
  } else if (offer.youClaimed && offer.status !== "completed") {
    action = (
      <button
        type="button"
        className="btn btn-outline-secondary"
        disabled={busy}
        onClick={() => changeSpot("DELETE")}
      >
        Release my spot
      </button>
    );
  } else if (offer.status === "active" && spotsLeft > 0) {
    action = (
      <button
        type="button"
        className="btn btn-primary"
        disabled={busy}
        onClick={() => changeSpot("POST")}
      >
        Claim a spot
      </button>
    );
  } else if (!offer.youClaimed) {
    action = (
      <p className="offer-detail-note">This offer is not taking new people.</p>
    );
  }

  return (
    <section className={`offer-detail ${patch}`}>
      <p className="offer-detail-back">
        <Link to="/offers">← All offers</Link>
      </p>

      {notice === "claimed" && (
        <ActionNotice
          title={`You're in! You have a spot with ${endSentence(offer.offerer.displayName)}`}
          linkTo="/my-claims"
          linkLabel="See My claimed spots"
          onDismiss={() => setNotice("")}
        />
      )}
      {notice === "released" && (
        <ActionNotice
          title="Your spot is now open for someone else."
          onDismiss={() => setNotice("")}
        />
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <article className="offer-detail-card">
        <span className="offer-detail-category">{offer.category}</span>
        <h1 className="offer-detail-title">{offer.title}</h1>
        <p className="offer-detail-description">{offer.description}</p>

        <div className="offer-detail-spots">
          <span className="offer-detail-squares" aria-hidden="true">
            {Array.from({ length: offer.spots }, (_, i) => (
              <span
                key={i}
                className={i < offer.claims.length ? "is-taken" : ""}
              />
            ))}
          </span>
          <span>
            {spotsLeft === 0
              ? "No spots left"
              : `${spotsLeft} of ${offer.spots} ${offer.spots === 1 ? "spot" : "spots"} open`}
          </span>
        </div>

        <dl className="offer-detail-meta">
          <div>
            <dt>When</dt>
            <dd>
              {formatDate(offer.date)}, {offer.availability}
            </dd>
          </div>
          <div>
            <dt>Area</dt>
            <dd>{offer.area}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd className="offer-detail-status">{offer.status}</dd>
          </div>
          <div>
            <dt>Offered by</dt>
            <dd>
              {offer.offerer.displayName}
              <Reputation reputation={offer.offerer.reputation} />
            </dd>
          </div>
        </dl>

        {offer.contactNote && (
          <p className="offer-detail-contact">
            <b>{isOwner ? "Your contact note:" : "How to reach them:"}</b>{" "}
            {offer.contactNote}
          </p>
        )}

        {isOwner && offer.claims.length > 0 && (
          <div className="offer-detail-claims">
            <h2>Who claimed a spot</h2>
            <ul>
              {offer.claims.map((c) => (
                <li key={c.userId}>
                  {c.displayName}, claimed {formatDate(c.claimedAt)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {action}
      </article>

      <CopyLinkButton />
    </section>
  );
}

OfferDetailPage.propTypes = {};

export default OfferDetailPage;
