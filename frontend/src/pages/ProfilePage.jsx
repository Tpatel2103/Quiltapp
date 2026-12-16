import { useEffect, useState } from "react";
import Reputation from "../components/shared/Reputation.jsx";
import useAuth from "../hooks/useAuth.js";
import { apiFetch } from "../api.js";
import "./ProfilePage.css";

function ProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch("/api/profile")
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setName(data.user.displayName);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setSaved("");
    if (!name.trim()) {
      setError("Enter a display name.");
      return;
    }
    setSaving(true);
    try {
      const data = await apiFetch("/api/profile", {
        method: "PATCH",
        body: { displayName: name },
      });
      updateUser({ displayName: data.user.displayName });
      setProfile((p) => ({
        ...p,
        user: { ...p.user, displayName: data.user.displayName },
      }));
      setSaved("Your display name was updated on all your posts.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return error ? (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    ) : (
      <p role="status">Loading your profile…</p>
    );
  }

  const { user, stats } = profile;
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;
  const cards = [
    { label: "Requests posted", value: stats.requestsPosted },
    { label: "People you helped", value: stats.peopleHelped },
    { label: "Offers shared", value: stats.offersShared },
    { label: "Spots claimed", value: stats.spotsClaimed },
  ];

  return (
    <section className="profile-page">
      <h1 className="page-title">{user.displayName}</h1>
      <p className="page-lede">
        @{user.username}
        {memberSince && ` · Member since ${memberSince}`} ·
        <Reputation reputation={stats.reputation} />
      </p>

      <h2 className="profile-page-heading">Your impact</h2>
      <ul className="profile-page-stats">
        {cards.map((card) => (
          <li key={card.label} className="profile-page-stat">
            <span className="profile-page-stat-value">{card.value}</span>
            <span className="profile-page-stat-label">{card.label}</span>
          </li>
        ))}
      </ul>

      <h2 className="profile-page-heading">Display name</h2>
      <form className="profile-page-form" onSubmit={handleSave} noValidate>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        {saved && (
          <div className="alert alert-success" role="status">
            {saved}
          </div>
        )}
        <label htmlFor="profile-name" className="form-label">
          What neighbors see on your posts
        </label>
        <div className="profile-page-row">
          <input
            id="profile-name"
            className="form-control"
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </section>
  );
}

ProfilePage.propTypes = {};

export default ProfilePage;
