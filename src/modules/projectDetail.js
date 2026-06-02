import { getProjectById, updateProject, getUsers } from '../services/api.js';
import { getSession, isManager } from '../services/auth.js';
import { renderLayout } from './layout.js';
import { getStatusBadge, formatDate, getUserName } from '../utils/helpers.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../utils/router.js';

const STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];

export async function renderProjectDetail(app) {
  renderLayout(app, '<div class="loader-container"><div class="spinner"></div></div>');

  const user = getSession();
  const id = history.state?.id;
  const main = app.querySelector('#main-content');

  if (!id) {
    navigate('/projects');
    return;
  }

  try {
    const [project, users] = await Promise.all([getProjectById(id), getUsers()]);
    const assignedUser = users.find(u => u.id === project.assignedTo);
    const canEditStatus = isManager() || project.assignedTo === user.id;
    const canFullEdit = isManager();

    main.innerHTML = `
      <div class="page-header">
        <div>
          <button class="btn btn-secondary btn-sm" id="back-btn">← Back to Projects</button>
          <h1 class="page-title" style="margin-top:12px">${project.name}</h1>
          <p class="page-subtitle">Project details</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          ${getStatusBadge(project.status)}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:2fr 1fr;gap:16px">
        <div>
          <div class="detail-section">
            <div class="detail-label">Description</div>
            <div class="detail-value" style="margin-top:8px;line-height:1.7">
              ${project.description || '<em style="color:var(--text-muted)">No description provided</em>'}
            </div>
          </div>

          ${canEditStatus ? `
            <div class="detail-section">
              <div class="detail-label" style="margin-bottom:12px">Update Status</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${STATUSES.map(s => `
                  <button class="btn ${project.status === s ? 'btn-primary' : 'btn-secondary'} btn-sm status-btn"
                    data-status="${s}" ${project.status === s ? 'disabled' : ''}>
                    ${s}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div>
          <div class="detail-section">
            <div style="display:flex;flex-direction:column;gap:16px">
              <div>
                <div class="detail-label">Status</div>
                <div class="detail-value" style="margin-top:6px">${getStatusBadge(project.status)}</div>
              </div>
              <div>
                <div class="detail-label">Created</div>
                <div class="detail-value" style="margin-top:4px">${formatDate(project.createdAt)}</div>
              </div>
              <div>
                <div class="detail-label">Responsible</div>
                <div class="detail-value" style="margin-top:4px;display:flex;align-items:center;gap:8px">
                  <div style="width:28px;height:28px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700;color:white;flex-shrink:0">
                    ${assignedUser?.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?'}
                  </div>
                  ${getUserName(users, project.assignedTo)}
                </div>
              </div>
              <div>
                <div class="detail-label">Role</div>
                <div class="detail-value" style="margin-top:4px">
                  <span class="badge badge-${assignedUser?.role}">${assignedUser?.role || 'Unknown'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    main.querySelector('#back-btn').addEventListener('click', () => navigate('/projects'));

    main.querySelectorAll('.status-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const newStatus = btn.dataset.status;
        btn.disabled = true;
        try {
          await updateProject(project.id, { status: newStatus });
          project.status = newStatus;
          showToast('Status updated', 'success');
          renderProjectDetail(app);
        } catch {
          showToast('Failed to update status', 'error');
          btn.disabled = false;
        }
      });
    });

  } catch {
    main.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <div class="empty-title">Project not found</div>
        <button class="btn btn-primary" onclick="history.back()">Go back</button>
      </div>
    `;
  }
}
