import { loginUser } from '../services/api.js';
import { saveSession } from '../services/auth.js';
import { navigate } from '../utils/router.js';
import { showToast } from '../utils/toast.js';

export function renderLogin(app) {
  app.innerHTML = `
    <div class="login-page">
      <div class="login-box">
        <div class="login-logo">
          <span class="dot"></span>
          ProjectFlow
        </div>
        <p class="login-subtitle">Sign in to your workspace</p>

        <form id="login-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="email">Email address</label>
            <input class="form-control" type="email" id="email"
              placeholder="you@company.com" autocomplete="email" />
            <div class="form-error" id="email-error"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="password">Password</label>
            <input class="form-control" type="password" id="password"
              placeholder="••••••••" autocomplete="current-password" />
            <div class="form-error" id="password-error"></div>
          </div>
          <div class="form-error" id="login-error" style="margin-bottom:12px"></div>
          <button class="btn btn-primary" type="submit" id="login-btn" style="width:100%;justify-content:center">
            Sign in
          </button>
        </form>

        <p class="login-footer-text">
          Test: manager@test.com / user@test.com — password: 123456
        </p>
      </div>
    </div>
  `;

  const form = app.querySelector('#login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors(app);

    const email = app.querySelector('#email').value.trim();
    const password = app.querySelector('#password').value.trim();
    let valid = true;

    if (!email) {
      showError(app, 'email-error', 'Email is required');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError(app, 'email-error', 'Enter a valid email');
      valid = false;
    }

    if (!password) {
      showError(app, 'password-error', 'Password is required');
      valid = false;
    }

    if (!valid) return;

    const btn = app.querySelector('#login-btn');
    btn.textContent = 'Signing in…';
    btn.disabled = true;

    try {
      const user = await loginUser(email, password);
      saveSession(user);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      showError(app, 'login-error', 'Invalid email or password');
      btn.textContent = 'Sign in';
      btn.disabled = false;
    }
  });
}

function showError(app, id, msg) {
  const el = app.querySelector(`#${id}`);
  if (el) el.textContent = msg;
}

function clearErrors(app) {
  app.querySelectorAll('.form-error').forEach(el => el.textContent = '');
  app.querySelectorAll('.form-control').forEach(el => el.classList.remove('error'));
}
