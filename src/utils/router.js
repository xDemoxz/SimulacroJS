import { isAuthenticated, isManager } from '../services/auth.js';
import { renderLogin } from '../modules/login.js';
import { renderDashboard } from '../modules/dashboard.js';
import { renderProjects } from '../modules/projects.js';
import { renderProjectDetail } from '../modules/projectDetail.js';

const routes = {
  '/login': { render: renderLogin, public: true },
  '/dashboard': { render: renderDashboard, public: false },
  '/projects': { render: renderProjects, public: false },
  '/projects/detail': { render: renderProjectDetail, public: false },
};

export function navigate(path, params = {}) {
  window.history.pushState(params, '', path);
  handleRoute();
}

function handleRoute() {
  const path = window.location.pathname;
  const route = routes[path] || routes['/login'];

  if (!route.public && !isAuthenticated()) {
    navigate('/login');
    return;
  }

  if (path === '/login' && isAuthenticated()) {
    navigate('/dashboard');
    return;
  }

  const app = document.getElementById('app');
  route.render(app);
}

export function initRouter() {
  window.addEventListener('popstate', handleRoute);
  handleRoute();
}
