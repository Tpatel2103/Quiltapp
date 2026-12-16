import { useEffect, useRef } from "react";

// Calls onRefresh every intervalMs while the tab is visible, and again
// whenever the user comes back to the tab, so changes made by other users
// appear without a manual reload.
export default function useAutoRefresh(onRefresh, intervalMs = 30000) {
  const saved = useRef(onRefresh);

  useEffect(() => {
    saved.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    const run = () => {
      if (document.visibilityState === "visible") saved.current();
    };
    const id = setInterval(run, intervalMs);
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, [intervalMs]);
}
