// Lightweight "who am I" helper — NOT real session-based auth.
// Login/signup checks the password against the server once, then we just
// remember who's "logged in" in localStorage. There's no token/session,
// so role checks here are UI-only convenience, not real security.

const KEY = "jobportal_current_user";
const EVENT = "jobportal_current_user_changed";

export function getCurrentUser() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getCurrentUserId() {
  const user = getCurrentUser();
  return user ? user.id : null;
}

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(KEY);
  } else {
    localStorage.setItem(KEY, JSON.stringify(user));
  }
  window.dispatchEvent(new Event(EVENT));
}

// Subscribe to changes (login/logout/company created). Returns an unsubscribe fn.
export function onCurrentUserChange(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}