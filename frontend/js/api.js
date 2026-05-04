const API_BASE = '/api';

function getToken() {
    return localStorage.getItem('ims_token');
}

function getUser() {
    const user = localStorage.getItem('ims_user');
    return user ? JSON.parse(user) : null;
}

function setAuth(token, user) {
    localStorage.setItem('ims_token', token);
    localStorage.setItem('ims_user', JSON.stringify(user));
}

function clearAuth() {
    localStorage.removeItem('ims_token');
    localStorage.removeItem('ims_user');
}

async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
        const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
        const data = await res.json();

        if (res.status === 401) {
            clearAuth();
            window.location.href = '/index.html';
            return null;
        }

        if (!res.ok) {
            throw new Error(data.error || 'An error occurred');
        }

        return data;
    } catch (err) {
        if (err.message.includes('Failed to fetch')) {
            throw new Error('Server is not reachable. Please try again.');
        }
        throw err;
    }
}

function api_get(endpoint) {
    return apiRequest(endpoint);
}

function api_post(endpoint, body) {
    return apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body) });
}

function api_put(endpoint, body) {
    return apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(body) });
}

function api_delete(endpoint) {
    return apiRequest(endpoint, { method: 'DELETE' });
}

// Auth guard
function requireAuth() {
    if (!getToken()) {
        window.location.href = '/index.html';
        return false;
    }
    return true;
}

// Toast notifications
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Format currency
function formatCurrency(amount) {
    return '$' + Number(amount).toFixed(2);
}

// Format date
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Format datetime
function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Setup sidebar navigation
function setupSidebar(activePage) {
    const user = getUser();
    if (!user) return;

    // Set user info
    const avatarEl = document.getElementById('userAvatar');
    const nameEl = document.getElementById('userName');
    const roleEl = document.getElementById('userRole');

    if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = user.role === 'super_admin' ? 'Super Admin' : 'Admin';

    // Hide users link for non-super_admin
    const usersNav = document.getElementById('navUsers');
    if (usersNav && user.role !== 'super_admin') {
        usersNav.style.display = 'none';
    }

    // Set active nav
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.dataset.page === activePage) {
            item.classList.add('active');
        }
    });

    // Logout
    const logoutBtn = document.getElementById('btnLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            clearAuth();
            window.location.href = '/index.html';
        });
    }

    // Mobile toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            overlay.classList.toggle('show');
        });
    }

    if (overlay) {
        overlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            overlay.classList.remove('show');
        });
    }
}

// Modal helpers
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}
