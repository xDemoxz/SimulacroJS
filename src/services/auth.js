const SESSION_KEY = 'pm_session';

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getSession() {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function isAuthenticated() {
  return getSession() !== null;
}

export function isManager() {
  const user = getSession();
  return user?.role === 'manager';
}

export function isCollaborator() {
  const user = getSession();
  return user?.role === 'collaborator';
}
