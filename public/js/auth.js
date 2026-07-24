// ---------------------------------------------------------------------------
// auth.js — Handles login and registration forms
// ---------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  // Redirect if already logged in
  if (isLoggedIn()) {
    const role = getUserRole();
    window.location.href = role === 'admin' ? '/admin.html' : '/events.html';
    return;
  }

  // -----------------------------------------------------------------------
  // Login form handler
  // -----------------------------------------------------------------------
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors('login');

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      // Frontend validation
      let valid = true;

      if (!email) {
        showFieldError('login-email', 'Email is required');
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError('login-email', 'Please enter a valid email');
        valid = false;
      }

      if (!password) {
        showFieldError('login-password', 'Password is required');
        valid = false;
      }

      if (!valid) return;

      const btn = document.getElementById('login-btn');
      btn.disabled = true;
      btn.textContent = 'Signing in...';

      try {
        const data = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        setToken(data.token);
        showToast('Login successful! Welcome back.');

        // Redirect based on role
        const user = decodeToken(data.token);
        setTimeout(() => {
          window.location.href = user.role === 'admin' ? '/admin.html' : '/events.html';
        }, 500);
      } catch (err) {
        document.getElementById('login-general-error').textContent = err.message;
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });
  }

  // -----------------------------------------------------------------------
  // Registration form handler
  // -----------------------------------------------------------------------
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors('reg');

      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm-password').value;

      // Frontend validation
      let valid = true;

      if (!name) {
        showFieldError('reg-name', 'Name is required');
        valid = false;
      } else if (name.length < 2) {
        showFieldError('reg-name', 'Name must be at least 2 characters');
        valid = false;
      }

      if (!email) {
        showFieldError('reg-email', 'Email is required');
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError('reg-email', 'Please enter a valid email');
        valid = false;
      }

      if (!password) {
        showFieldError('reg-password', 'Password is required');
        valid = false;
      } else if (password.length < 6) {
        showFieldError('reg-password', 'Password must be at least 6 characters');
        valid = false;
      }

      if (password !== confirmPassword) {
        showFieldError('reg-confirm-password', 'Passwords do not match');
        valid = false;
      }

      if (!valid) return;

      const btn = document.getElementById('register-btn');
      btn.disabled = true;
      btn.textContent = 'Creating account...';

      try {
        const data = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, confirmPassword }),
        });

        setToken(data.token);
        showToast('Account created successfully!');

        setTimeout(() => {
          window.location.href = '/events.html';
        }, 500);
      } catch (err) {
        document.getElementById('reg-general-error').textContent = err.message;
        btn.disabled = false;
        btn.textContent = 'Create Account';
      }
    });
  }
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function showFieldError(fieldId, message) {
  const errorEl = document.getElementById(`${fieldId}-error`);
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearErrors(prefix) {
  const errors = document.querySelectorAll(`[id^="${prefix}"][id$="-error"]`);
  errors.forEach((el) => (el.textContent = ''));
}
