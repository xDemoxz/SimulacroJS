export function getStatusBadge(status) {
  const map = {
    'Pending': 'badge-pending',
    'In Progress': 'badge-in-progress',
    'Completed': 'badge-completed',
    'Cancelled': 'badge-cancelled',
  };
  return `<span class="badge ${map[status] || 'badge-pending'}">${status}</span>`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function getInitials(name) {
  return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
}

export function getUserName(users, id) {
  const u = users.find(u => u.id === id);
  return u ? u.name : 'Unassigned';
}
