let editingProdId = null;
let categoriesList = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    setupSidebar('products');

    try {
        categoriesList = await api_get('/categories');
        const select = document.getElementById('prodCategory');
        select.innerHTML = '<option value="">Select Category</option>' +
            categoriesList.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (err) {
        console.error('Failed to load categories:', err);
    }

    loadProducts();

    document.getElementById('btnAddProduct').addEventListener('click', () => {
        editingProdId = null;
        document.getElementById('modalTitle').textContent = 'Add Product';
        document.getElementById('productForm').reset();
        openModal('productModal');
    });

    document.getElementById('productForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('prodName').value.trim(),
            category_id: parseInt(document.getElementById('prodCategory').value),
            price: parseFloat(document.getElementById('prodPrice').value),
            quantity: parseInt(document.getElementById('prodQty').value) || 0,
            description: document.getElementById('prodDesc').value.trim(),
        };

        if (!data.name || !data.category_id || isNaN(data.price)) {
            showToast('Name, category, and price are required.', 'error');
            return;
        }

        try {
            if (editingProdId) {
                await api_put(`/products/${editingProdId}`, data);
                showToast('Product updated successfully!');
            } else {
                await api_post('/products', data);
                showToast('Product created successfully!');
            }
            closeModal('productModal');
            loadProducts();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
});

async function loadProducts() {
    try {
        const products = await api_get('/products');
        const tbody = document.getElementById('productsBody');

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted" style="padding:2rem">No products yet</td></tr>';
            return;
        }

        tbody.innerHTML = products.map(p => {
            const pJson = JSON.stringify(p).replace(/'/g, '&#39;').replace(/"/g, '&quot;');
            return `
      <tr>
        <td class="fw-600">${p.name}</td>
        <td><span class="badge badge-primary">${p.category_name || '-'}</span></td>
        <td class="fw-600">${formatCurrency(p.price)}</td>
        <td>
          <span class="badge ${p.quantity <= 10 ? 'badge-danger' : p.quantity <= 50 ? 'badge-warning' : 'badge-success'}">
            ${p.quantity}
          </span>
        </td>
        <td>${p.description || '-'}</td>
        <td>${formatDate(p.created_at)}</td>
        <td>
          <div class="actions-cell">
            <button class="btn-icon" onclick='editProduct(${pJson})' title="Edit">✏️</button>
            <button class="btn-icon" onclick="deleteProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}')" title="Delete" style="color:var(--accent)">🗑️</button>
          </div>
        </td>
      </tr>`;
        }).join('');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function editProduct(p) {
    editingProdId = p.id;
    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodCategory').value = p.category_id;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodQty').value = p.quantity;
    document.getElementById('prodDesc').value = p.description || '';
    openModal('productModal');
}

async function deleteProduct(id, name) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
        await api_delete(`/products/${id}`);
        showToast('Product deleted successfully!');
        loadProducts();
    } catch (err) {
        showToast(err.message, 'error');
    }
}
