// ---------------------------------------------------------------------------
// api.js — Shared API helper & auth utilities
// ---------------------------------------------------------------------------

const API_BASE = '/api';

// ---------------------------------------------------------------------------
// Core fetch wrapper
// ---------------------------------------------------------------------------
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Auto-attach JWT if logged in
  const token = getToken();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (err) {
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Auth helpers
// ---------------------------------------------------------------------------
function getToken() {
  return localStorage.getItem('sep_token');
}

function setToken(token) {
  localStorage.setItem('sep_token', token);
}

function removeToken() {
  localStorage.removeItem('sep_token');
}

function isLoggedIn() {
  const token = getToken();
  if (!token) return false;

  try {
    const payload = decodeToken(token);
    // Check expiry
    if (payload.exp * 1000 < Date.now()) {
      removeToken();
      return false;
    }
    return true;
  } catch {
    removeToken();
    return false;
  }
}

function decodeToken(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  return decodeToken(token);
}

function getUserRole() {
  const user = getCurrentUser();
  return user ? user.role : null;
}

function logout() {
  removeToken();
  window.location.href = '/login.html';
}

// ---------------------------------------------------------------------------
// Navigation — dynamic navbar based on auth state
// ---------------------------------------------------------------------------
function initNavbar() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  const loggedIn = isLoggedIn();
  const user = getCurrentUser();
  const isAdmin = user && user.role === 'admin';

  let links = `
    <a href="/index.html" class="nav-logo">
      <span class="logo-icon">⚡</span>
      <span>Smart Events</span>
    </a>
    <div class="nav-links">
      <a href="/events.html" class="nav-link">Events</a>
  `;

  if (loggedIn) {
    if (isAdmin) {
      links += `<a href="/admin.html" class="nav-link">Admin Panel</a>`;
    }
    links += `
      <a href="/my-bookings.html" class="nav-link">My Bookings</a>
      <div class="nav-user">
        <span class="nav-user-name">${user.name}</span>
        <button onclick="logout()" class="btn btn-sm btn-outline">Logout</button>
      </div>
    `;
  } else {
    links += `
      <a href="/login.html" class="nav-link">Login</a>
      <a href="/register.html" class="btn btn-sm btn-primary">Sign Up</a>
    `;
  }

  links += `</div>
    <button class="nav-hamburger" onclick="toggleMobileMenu()" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
  `;

  nav.innerHTML = links;
}

function toggleMobileMenu() {
  const navLinks = document.querySelector('.nav-links');
  if (navLinks) {
    navLinks.classList.toggle('active');
  }
}

// ---------------------------------------------------------------------------
// Toast notifications
// ---------------------------------------------------------------------------
function showToast(message, type = 'success') {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span class="toast-message">${message}</span>
  `;

  document.body.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => toast.classList.add('toast-show'));

  // Auto-remove
  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ---------------------------------------------------------------------------
// Date formatting
// ---------------------------------------------------------------------------
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateTime(dateStr) {
  return `${formatDate(dateStr)} at ${formatTime(dateStr)}`;
}

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`;
}

// ---------------------------------------------------------------------------
// Init on DOM ready
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
});
