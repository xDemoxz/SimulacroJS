import { getSession, clearSession, isManager } from '../services/auth.js';
import { navigate } from '../utils/router.js';
import { toggleTheme, getCurrentTheme } from '../utils/theme.js';
import { getInitials } from '../utils/helpers.js';

export function renderLayout(app, content) {
  const user = getSession();

  app.innerHTML = `
    <div class="layout">
      <header class="topbar">
        <div class="topbar-brand">
          <span class="dot"></span>
          ProjectFlow
        </div>
        <div class="topbar-right">
          <button class="theme-toggle" id="theme-toggle" title="Toggle theme">
            ${getCurrentTheme() === 'dark' ? '☀️' : '🌙'}
          </button>
          <div class="topbar-user">
            <div class="user-avatar">${getInitials(user?.name)}</div>
            <div class="user-info">
              <span class="user-name">${user?.name}</span>
              <span class="user-role">${user?.role}</span>
            </div>
          </div>
          <button class="btn-logout" id="logout-btn">↪ Logout</button>
        </div>
      </header>

      <aside class="sidebar" id="sidebar">
        <div class="sidebar-section">
          <div class="sidebar-label">Navigation</div>
          <nav>
            <a class="nav-link ${location.pathname === '/dashboard' ? 'active' : ''}" 
               data-path="/dashboard">
              <span class="icon">⊞</span> Dashboard
            </a>
            <a class="nav-link ${location.pathname.startsWith('/projects') ? 'active' : ''}" 
               data-path="/projects">
              <span class="icon">◫</span> Projects
            </a>
          </nav>
        </div>
      </aside>

      <main class="main-content" id="main-content">
        ${content}
      </main>
    </div>
  `;

  // Events
  app.querySelector('#logout-btn').addEventListener('click', () => {
    clearSession();
    navigate('/login');
  });

  app.querySelector('#theme-toggle').addEventListener('click', (e) => {
    const theme = toggleTheme();
    e.currentTarget.textContent = theme === 'dark' ? '☀️' : '🌙';
  });

  app.querySelectorAll('.nav-link[data-path]').forEach(link => {
    link.addEventListener('click', () => navigate(link.dataset.path));
  });
}
