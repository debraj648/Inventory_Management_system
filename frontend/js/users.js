let editingUserId = null;

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    const user = getUser();
    if (user.role !== 'super_admin') {
        window.location.href = '/dashboard.html';
        return;
    }
    setupSidebar('users');
    loadUsers();

    document.getElementById('btnAddUser').addEventListener('click', () => {
        editingUserId = null;
        document.getElementById('modalTitle').textContent = 'Add Admin User';
        document.getElementById('userForm').reset();
        document.getElementById('passwordGroup').style.display = 'block';
        openModal('userModal');
    });

    document.getElementById('userForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('userName_input').value.trim(),
            email: document.getElementById('userEmail').value.trim(),
        };
        const password = document.getElementById('userPassword').value;

        if (!data.name || !data.email) {
            showToast('Name and email are required.', 'error');
            return;
        }

        try {
            if (editingUserId) {
                if (password) data.password = password;
                await api_put(`/users/${editingUserId}`, data);
                showToast('User updated successfully!');
            } else {
                if (!password) {
                    showToast('Password is required for new users.', 'error');
                    return;
                }
                data.password = password;
                await api_post('/users', data);
                showToast('User created successfully!');
            }
            closeModal('userModal');
            loadUsers();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
});

async function loadUsers() {
    try {
        const users = await api_get('/users');
        const tbody = document.getElementById('usersBody');

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted" style="padding:2rem">No admin users yet</td></tr>';
            return;
        }

        tbody.innerHTML = users.map(u => `
      <tr>
        <td class="fw-600">${u.name}</td>
        <td>${u.email}</td>
        <td><span class="badge badge-primary">${u.role}</span></td>
        <td>${formatDate(u.created_at)}</td>
        <td>
          <button class="btn-icon" onclick="editUser(${u.id}, '${u.name.replace(/'/g, "\\'")}', '${u.email}')" title="Edit">✏️</button>
        </td>
      </tr>
    `).join('');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function editUser(id, name, email) {
    editingUserId = id;
    document.getElementById('modalTitle').textContent = 'Edit Admin User';
    document.getElementById('userName_input').value = name;
    document.getElementById('userEmail').value = email;
    document.getElementById('userPassword').value = '';
    document.getElementById('passwordGroup').style.display = 'block';
    openModal('userModal');
}
