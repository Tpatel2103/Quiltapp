// Remembers when the user last opened each "My" page, per user and device,
// so the navigation bar can count what is new since then.
const EVENT = "quilt:seen";
const key = (userId, area) => `quilt-seen:${userId}:${area}`;

export function getLastSeen(userId, area) {
  try {
    const value = localStorage.getItem(key(userId, area));
    if (value) return value;
    // First visit on this device: start counting from now.
    const now = new Date().toISOString();
    localStorage.setItem(key(userId, area), now);
    return now;
  } catch {
    return new Date().toISOString();
  }
}

export function markSeen(userId, area) {
  try {
    localStorage.setItem(key(userId, area), new Date().toISOString());
  } catch {
    // Ignore: the badge simply won't clear on this device.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onSeen(handler) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
