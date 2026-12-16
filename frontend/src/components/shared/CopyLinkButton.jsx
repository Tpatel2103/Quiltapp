import { useState } from "react";
import "./CopyLinkButton.css";

// Copies the current page's address so it can be shared.
function CopyLinkButton() {
  const [status, setStatus] = useState("");

  async function copy() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied. Paste it anywhere to share.");
    } catch {
      setStatus(`Copy this link to share: ${url}`);
    }
  }

  return (
    <div className="copy-link">
      <button
        type="button"
        className="btn btn-outline-primary btn-sm"
        onClick={copy}
      >
        Copy link
      </button>
      <span className="copy-link-status" role="status">
        {status}
      </span>
    </div>
  );
}

CopyLinkButton.propTypes = {};

export default CopyLinkButton;
