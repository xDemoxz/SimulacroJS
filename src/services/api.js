const BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP error ${res.status}`);
  if (res.status === 204) return null;
  return res.json();
}

// AUTH
export async function loginUser(email, password) {
  const users = await request(`/users?email=${encodeURIComponent(email)}`);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) throw new Error('Invalid credentials');
  return user;
}

// PROJECTS
export function getProjects() {
  return request('/projects');
}

export function getProjectById(id) {
  return request(`/projects/${id}`);
}

export function createProject(data) {
  return request('/projects', { method: 'POST', body: JSON.stringify(data) });
}

export function updateProject(id, data) {
  return request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
}

export function deleteProject(id) {
  return request(`/projects/${id}`, { method: 'DELETE' });
}

// USERS
export function getUsers() {
  return request('/users');
}
