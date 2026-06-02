import { getProjects, getUsers, createProject, updateProject, deleteProject } from '../services/api.js';
import { getSession, isManager } from '../services/auth.js';
import { renderLayout } from './layout.js';
import { getStatusBadge, formatDate, getUserName, getInitials } from '../utils/helpers.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../utils/router.js';

const STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];

let allProjects = [];
let allUsers = [];
let searchQuery = '';
let filterStatus = '';

export async function renderProjects(app) {
  renderLayout(app, '<div class="loader-container"><div class="spinner"></div></div>');
  const user = getSession();
  const main = app.querySelector('#main-content');

  try {
    [allProjects, allUsers] = await Promise.all([getProjects(), getUsers()]);
    renderProjectsView(main, user);
  } catch {
    main.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div>
      <div class="empty-title">Could not load projects</div>
      <p>Make sure json-server is running on port 3000</p></div>`;
  }
}

function getVisibleProjects(user) {
  let projects = isManager()
    ? [...allProjects]
    : allProjects.filter(p => p.assignedTo === user.id);

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    projects = projects.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q)
    );
  }

  if (filterStatus) {
    projects = projects.filter(p => p.status === filterStatus);
  }

  return projects;
}

function renderProjectsView(main, user) {
  const visible = getVisibleProjects(user);

  main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Projects</h1>
        <p class="page-subtitle">${isManager() ? 'Manage all projects' : 'Your assigned projects'}</p>
      </div>
      ${isManager() ? `<button class="btn btn-primary" id="create-btn">+ New Project</button>` : ''}
    </div>

    <div class="toolbar">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search projects…" id="search-input" value="${searchQuery}" />
      </div>
      <select class="filter-select" id="filter-status">
        <option value="">All statuses</option>
        ${STATUSES.map(s => `<option value="${s}" ${filterStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>

    ${visible.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <div class="empty-title">No projects found</div>
        <p>${searchQuery || filterStatus ? 'Try changing your search or filters' : 'No projects available'}</p>
      </div>
    ` : `
      <div class="projects-grid" id="projects-grid">
        ${visible.map(p => renderProjectCard(p, user)).join('')}
      </div>
    `}
  `;

  // Search
  main.querySelector('#search-input')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProjectsView(main, user);
  });

  // Filter
  main.querySelector('#filter-status')?.addEventListener('change', (e) => {
    filterStatus = e.target.value;
    renderProjectsView(main, user);
  });

  // Create
  main.querySelector('#create-btn')?.addEventListener('click', () => {
    openProjectModal(main, user, null);
  });

  // Card clicks
  main.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.project-actions')) return;
      navigate('/projects/detail', { id: card.dataset.id });
      window.history.replaceState({ id: card.dataset.id }, '', '/projects/detail');
    });
  });

  // Edit buttons
  main.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      const project = allProjects.find(p => p.id === id);
      openProjectModal(main, user, project);
    });
  });

  // Delete buttons
  main.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      openDeleteModal(main, user, id);
    });
  });
}

function renderProjectCard(p, user) {
  const canEdit = isManager();
  const canDelete = isManager();

  return `
    <div class="project-card" data-id="${p.id}">
      <div class="project-card-header">
        <h3 class="project-name">${p.name}</h3>
        ${getStatusBadge(p.status)}
      </div>
      <p class="project-description">${p.description || 'No description'}</p>
      <div class="project-meta">
        <span class="project-date">📅 ${formatDate(p.createdAt)}</span>
        <div class="project-actions">
          ${canEdit ? `<button class="btn-icon btn-edit" data-id="${p.id}" title="Edit">✏️</button>` : ''}
          ${canDelete ? `<button class="btn-icon btn-del" data-id="${p.id}" title="Delete">🗑️</button>` : ''}
        </div>
      </div>
      <div style="font-size:0.78rem;color:var(--text-muted)">
        👤 ${getUserName(allUsers, p.assignedTo)}
      </div>
    </div>
  `;
}

function openProjectModal(main, user, project) {
  const isEdit = project !== null;
  const collaborators = allUsers.filter(u => u.role === 'collaborator');

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${isEdit ? 'Edit Project' : 'New Project'}</h2>
        <button class="modal-close" id="modal-close">✕</button>
      </div>
      <form id="project-form" novalidate>
        <div class="form-group">
          <label class="form-label">Project Name *</label>
          <input class="form-control" id="f-name" type="text" 
            value="${project?.name || ''}" placeholder="e.g. Website Redesign" />
          <div class="form-error" id="e-name"></div>
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea class="form-control" id="f-desc" rows="3" 
            placeholder="Brief project description…">${project?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Status *</label>
          <select class="form-control" id="f-status">
            ${STATUSES.map(s => `<option value="${s}" ${project?.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Assigned To *</label>
          <select class="form-control" id="f-assigned">
            <option value="">Select collaborator…</option>
            ${collaborators.map(u => `
              <option value="${u.id}" ${project?.assignedTo === u.id ? 'selected' : ''}>${u.name}</option>
            `).join('')}
          </select>
          <div class="form-error" id="e-assigned"></div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" id="cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary" id="submit-btn">
            ${isEdit ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector('#modal-close').addEventListener('click', () => overlay.remove());
  overlay.querySelector('#cancel-btn').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#project-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = overlay.querySelector('#f-name').value.trim();
    const description = overlay.querySelector('#f-desc').value.trim();
    const status = overlay.querySelector('#f-status').value;
    const assignedTo = parseInt(overlay.querySelector('#f-assigned').value);
    let valid = true;

    overlay.querySelector('#e-name').textContent = '';
    overlay.querySelector('#e-assigned').textContent = '';

    if (!name) {
      overlay.querySelector('#e-name').textContent = 'Name is required';
      valid = false;
    }
    if (!assignedTo) {
      overlay.querySelector('#e-assigned').textContent = 'Please select a collaborator';
      valid = false;
    }
    if (!valid) return;

    const btn = overlay.querySelector('#submit-btn');
    btn.disabled = true;
    btn.textContent = 'Saving…';

    try {
      const data = {
        name, description, status, assignedTo,
        createdAt: project?.createdAt || new Date().toISOString().split('T')[0],
      };

      if (isEdit) {
        const updated = await updateProject(project.id, data);
        const idx = allProjects.findIndex(p => p.id === project.id);
        if (idx !== -1) allProjects[idx] = updated;
        showToast('Project updated', 'success');
      } else {
        const created = await createProject(data);
        allProjects.push(created);
        showToast('Project created', 'success');
      }

      overlay.remove();
      renderProjectsView(main, user);
    } catch {
      showToast('Failed to save project', 'error');
      btn.disabled = false;
      btn.textContent = isEdit ? 'Save Changes' : 'Create Project';
    }
  });
}

function openDeleteModal(main, user, id) {
  const project = allProjects.find(p => p.id === id);

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" style="max-width:400px;text-align:center">
      <div style="font-size:2.5rem;margin-bottom:16px">🗑️</div>
      <h2 class="modal-title" style="margin-bottom:8px">Delete Project?</h2>
      <p style="color:var(--text-secondary);margin-bottom:24px">
        "<strong>${project?.name}</strong>" will be permanently deleted.
      </p>
      <div style="display:flex;gap:10px;justify-content:center">
        <button class="btn btn-secondary" id="cancel">Cancel</button>
        <button class="btn btn-danger" id="confirm">Yes, delete</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#cancel').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#confirm').addEventListener('click', async () => {
    try {
      await deleteProject(id);
      allProjects = allProjects.filter(p => p.id !== id);
      showToast('Project deleted', 'success');
      overlay.remove();
      renderProjectsView(main, user);
    } catch {
      showToast('Failed to delete project', 'error');
    }
  });
}
