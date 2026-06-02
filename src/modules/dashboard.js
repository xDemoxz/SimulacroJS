import { getProjects } from '../services/api.js';
import { getSession, isManager } from '../services/auth.js';
import { renderLayout } from './layout.js';
import { getStatusBadge, formatDate, getUserName } from '../utils/helpers.js';
import { navigate } from '../utils/router.js';

export async function renderDashboard(app) {
  renderLayout(app, '<div class="loader-container"><div class="spinner"></div><span>Loading dashboard…</span></div>');

  const user = getSession();
  const main = app.querySelector('#main-content');

  try {
    const allProjects = await getProjects();

    const myProjects = isManager()
      ? allProjects
      : allProjects.filter(p => p.assignedTo === user.id);

    const total = myProjects.length;
    const active = myProjects.filter(p => p.status === 'In Progress').length;
    const completed = myProjects.filter(p => p.status === 'Completed').length;
    const pending = myProjects.filter(p => p.status === 'Pending').length;

    const statsHtml = isManager() ? `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--accent-glow)">📁</div>
          <div class="stat-value">${total}</div>
          <div class="stat-label">Total Projects</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--info-bg)">⚡</div>
          <div class="stat-value" style="color:var(--info)">${active}</div>
          <div class="stat-label">In Progress</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--success-bg)">✓</div>
          <div class="stat-value" style="color:var(--success)">${completed}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--warning-bg)">⏳</div>
          <div class="stat-value" style="color:var(--warning)">${pending}</div>
          <div class="stat-label">Pending</div>
        </div>
      </div>
    ` : `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--accent-glow)">📁</div>
          <div class="stat-value">${total}</div>
          <div class="stat-label">My Projects</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--info-bg)">⚡</div>
          <div class="stat-value" style="color:var(--info)">${active}</div>
          <div class="stat-label">In Progress</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:var(--success-bg)">✓</div>
          <div class="stat-value" style="color:var(--success)">${completed}</div>
          <div class="stat-label">Completed</div>
        </div>
      </div>
    `;

    const recentHtml = myProjects.slice(0, 5).map(p => `
      <tr style="border-bottom:1px solid var(--border);cursor:pointer" 
          class="project-row" data-id="${p.id}">
        <td style="padding:14px 16px;font-weight:500">${p.name}</td>
        <td style="padding:14px 16px">${getStatusBadge(p.status)}</td>
        <td style="padding:14px 16px;color:var(--text-secondary);font-size:0.85rem">
          ${formatDate(p.createdAt)}
        </td>
      </tr>
    `).join('');

    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Good to see you, ${user.name.split(' ')[0]} 👋</h1>
          <p class="page-subtitle">Here's an overview of your workspace</p>
        </div>
        ${isManager() ? `<button class="btn btn-primary" id="go-projects">+ New Project</button>` : ''}
      </div>

      ${statsHtml}

      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <h2 style="font-family:var(--font-display);font-size:1rem;font-weight:700">
            ${isManager() ? 'Recent Projects' : 'My Projects'}
          </h2>
          <button class="btn btn-secondary btn-sm" id="view-all">View all →</button>
        </div>
        ${myProjects.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">📂</div>
            <div class="empty-title">No projects yet</div>
            <p>Projects assigned to you will appear here</p>
          </div>
        ` : `
          <table style="width:100%;border-collapse:collapse">
            <thead>
              <tr style="border-bottom:1px solid var(--border)">
                <th style="text-align:left;padding:8px 16px;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted)">Name</th>
                <th style="text-align:left;padding:8px 16px;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted)">Status</th>
                <th style="text-align:left;padding:8px 16px;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted)">Created</th>
              </tr>
            </thead>
            <tbody>${recentHtml}</tbody>
          </table>
        `}
      </div>
    `;

    main.querySelectorAll('.project-row').forEach(row => {
      row.addEventListener('click', () => {
        window.history.pushState({ id: row.dataset.id }, '', '/projects/detail');
        navigate('/projects/detail', { id: row.dataset.id });
      });
    });

    main.querySelector('#view-all')?.addEventListener('click', () => navigate('/projects'));
    main.querySelector('#go-projects')?.addEventListener('click', () => navigate('/projects'));

  } catch (err) {
    main.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <div class="empty-title">Could not load data</div>
        <p>Make sure json-server is running on port 3000</p>
      </div>
    `;
  }
}
