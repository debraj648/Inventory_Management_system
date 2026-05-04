let editingCustId = null;

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    setupSidebar('customers');
    loadCustomers();

    document.getElementById('btnAddCustomer').addEventListener('click', () => {
        editingCustId = null;
        document.getElementById('modalTitle').textContent = 'Add Customer';
        document.getElementById('customerForm').reset();
        openModal('customerModal');
    });

    document.getElementById('customerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('custName').value.trim(),
            email: document.getElementById('custEmail').value.trim(),
            phone: document.getElementById('custPhone').value.trim(),
            address: document.getElementById('custAddress').value.trim(),
        };
        if (!data.name) { showToast('Customer name is required.', 'error'); return; }

        try {
            if (editingCustId) {
                await api_put(`/customers/${editingCustId}`, data);
                showToast('Customer updated!');
            } else {
                await api_post('/customers', data);
                showToast('Customer created!');
            }
            closeModal('customerModal');
            loadCustomers();
        } catch (err) { showToast(err.message, 'error'); }
    });
});

async function loadCustomers() {
    try {
        const customers = await api_get('/customers');
        const tbody = document.getElementById('customersBody');
        if (customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:2rem">No customers yet</td></tr>';
            return;
        }
        tbody.innerHTML = customers.map(c => `
      <tr>
        <td class="fw-600">${c.name}</td>
        <td>${c.email || '-'}</td>
        <td>${c.phone || '-'}</td>
        <td>${c.address || '-'}</td>
        <td><span class="badge badge-primary">${c.order_count}</span></td>
        <td><button class="btn-icon" onclick='editCustomer(${JSON.stringify(c)})' title="Edit">✏️</button></td>
      </tr>
    `).join('');
    } catch (err) { showToast(err.message, 'error'); }
}

function editCustomer(c) {
    editingCustId = c.id;
    document.getElementById('modalTitle').textContent = 'Edit Customer';
    document.getElementById('custName').value = c.name;
    document.getElementById('custEmail').value = c.email || '';
    document.getElementById('custPhone').value = c.phone || '';
    document.getElementById('custAddress').value = c.address || '';
    openModal('customerModal');
}
