import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import ActionNotice from "../shared/ActionNotice.jsx";
import CopyLinkButton from "../shared/CopyLinkButton.jsx";
import Reputation from "../shared/Reputation.jsx";
import useAuth from "../../hooks/useAuth.js";
import { apiFetch } from "../../api.js";
import { CATEGORY_PATCH } from "../../constants.js";
import { formatDate, endSentence } from "../../utils/format.js";
import "./RequestDetailPage.css";

// One request on its own page, with a shareable link — owned by Heta
function RequestDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [error, setError] = useState("");
  const [helped, setHelped] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch(`/api/requests/${id}/details`)
      .then((data) => {
        setRequest(data);
        setError("");
      })
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleHelp() {
    setBusy(true);
    try {
      await apiFetch(`/api/requests/${id}/help`, { method: "POST" });
      setHelped(true);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!request) {
    return error ? (
      <div className="alert alert-danger" role="alert">
        {error} <Link to="/requests">Back to requests</Link>
      </div>
    ) : (
      <p role="status">Loading request…</p>
    );
  }

  const isOwner = user && request.requester._id === user._id;
  const isHelper = user && request.helper?._id === user._id;
  const patch = CATEGORY_PATCH[request.category] || "patch-stone";

  let action;
  if (!user) {
    action = (
      <Link
        to="/login"
        state={{ from: location.pathname }}
        className="btn btn-primary"
      >
        Log in to help
      </Link>
    );
  } else if (isOwner) {
    action = (
      <div className="request-detail-actions">
        {request.status !== "completed" && (
          <Link
            to={`/requests/${request._id}/edit`}
            className="btn btn-primary"
          >
            Edit request
          </Link>
        )}
        <Link to="/my-requests" className="btn btn-outline-primary">
          Manage in My requests
        </Link>
      </div>
    );
  } else if (request.status === "open") {
    action = (
      <button
        type="button"
        className="btn btn-primary"
        disabled={busy}
        onClick={handleHelp}
      >
        I can help
      </button>
    );
  } else if (!isHelper) {
    action = (
      <p className="request-detail-note">
        Someone is already helping with this request.
      </p>
    );
  }

  return (
    <section className={`request-detail ${patch}`}>
      <p className="request-detail-back">
        <Link to="/requests">← All requests</Link>
      </p>

      {helped && (
        <ActionNotice
          title={`You're helping ${endSentence(request.requester.displayName)} Thank you!`}
          linkTo="/my-requests?tab=helping"
          linkLabel="See it in My requests"
          onDismiss={() => setHelped(false)}
        />
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <article className="request-detail-card">
        <span className="request-detail-category">{request.category}</span>
        <h1 className="request-detail-title">{request.title}</h1>
        <p className="request-detail-description">{request.description}</p>

        <dl className="request-detail-meta">
          <div>
            <dt>Urgency</dt>
            <dd>
              <span
                className={`request-detail-urgency urgency-${request.urgency}`}
              >
                {request.urgency}
              </span>
            </dd>
          </div>
          <div>
            <dt>Area</dt>
            <dd>{request.area}</dd>
          </div>
          <div>
            <dt>Needed by</dt>
            <dd>{formatDate(request.neededBy)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd className="request-detail-status">{request.status}</dd>
          </div>
          <div>
            <dt>Posted by</dt>
            <dd>
              {request.requester.displayName}
              <Reputation reputation={request.requester.reputation} />
            </dd>
          </div>
          {request.helper && (
            <div>
              <dt>Helper</dt>
              <dd>{request.helper.displayName}</dd>
            </div>
          )}
        </dl>

        {(isOwner || isHelper) && request.contactNote && (
          <p className="request-detail-contact">
            <b>{isHelper ? "How to reach them:" : "Your contact note:"}</b>{" "}
            {request.contactNote}
          </p>
        )}

        {action}
      </article>

      <CopyLinkButton />
    </section>
  );
}

RequestDetailPage.propTypes = {};

export default RequestDetailPage;
