let editingCatId = null;

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    setupSidebar('categories');
    loadCategories();

    document.getElementById('btnAddCategory').addEventListener('click', () => {
        editingCatId = null;
        document.getElementById('modalTitle').textContent = 'Add Category';
        document.getElementById('categoryForm').reset();
        openModal('categoryModal');
    });

    document.getElementById('categoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('catName').value.trim(),
            description: document.getElementById('catDesc').value.trim(),
        };

        if (!data.name) {
            showToast('Category name is required.', 'error');
            return;
        }

        try {
            if (editingCatId) {
                await api_put(`/categories/${editingCatId}`, data);
                showToast('Category updated successfully!');
            } else {
                await api_post('/categories', data);
                showToast('Category created successfully!');
            }
            closeModal('categoryModal');
            loadCategories();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
});

async function loadCategories() {
    try {
        const categories = await api_get('/categories');
        const tbody = document.getElementById('categoriesBody');

        if (categories.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted" style="padding:2rem">No categories yet</td></tr>';
            return;
        }

        tbody.innerHTML = categories.map(c => `
      <tr>
        <td class="fw-600">${c.name}</td>
        <td>${c.description || '-'}</td>
        <td><span class="badge badge-primary">${c.product_count}</span></td>
        <td>${formatDate(c.created_at)}</td>
        <td>
          <button class="btn-icon" onclick="editCategory(${c.id}, '${c.name.replace(/'/g, "\\'")}', '${(c.description || '').replace(/'/g, "\\'")}')" title="Edit">✏️</button>
        </td>
      </tr>
    `).join('');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function editCategory(id, name, desc) {
    editingCatId = id;
    document.getElementById('modalTitle').textContent = 'Edit Category';
    document.getElementById('catName').value = name;
    document.getElementById('catDesc').value = desc;
    openModal('categoryModal');
}
