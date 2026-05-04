document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    setupSidebar('view-orders');

    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('id');

    if (orderId) {
        document.getElementById('ordersListView').style.display = 'none';
        document.getElementById('orderDetailView').style.display = 'block';
        loadOrderDetail(orderId);
    } else {
        loadOrders();
    }
});

async function loadOrders() {
    try {
        const orders = await api_get('/orders');
        const tbody = document.getElementById('ordersBody');
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:2rem">No orders yet</td></tr>';
            return;
        }
        tbody.innerHTML = orders.map(o => `
      <tr class="clickable" onclick="viewOrder(${o.id})">
        <td class="fw-600">${o.order_number}</td>
        <td>${o.customer_name}</td>
        <td class="fw-600 text-primary">${formatCurrency(o.total_amount)}</td>
        <td><span class="badge badge-success">${o.status}</span></td>
        <td>${o.created_by_name || '-'}</td>
        <td>${formatDateTime(o.created_at)}</td>
      </tr>
    `).join('');
    } catch (err) { showToast(err.message, 'error'); }
}

function viewOrder(id) {
    window.location.href = `/view-orders.html?id=${id}`;
}

async function loadOrderDetail(id) {
    try {
        const order = await api_get(`/orders/${id}`);
        const container = document.getElementById('billContent');
        container.innerHTML = `
      <div class="bill-header">
        <h2>📦 IMS Invoice</h2>
        <p style="color:var(--text-muted);margin-top:0.3rem">Order Bill</p>
      </div>
      <div class="bill-meta">
        <div class="bill-meta-group">
          <h4>Order Info</h4>
          <p><strong>Order #:</strong> ${order.order_number}</p>
          <p><strong>Date:</strong> ${formatDateTime(order.created_at)}</p>
          <p><strong>Status:</strong> <span class="badge badge-success">${order.status}</span></p>
          <p><strong>Created by:</strong> ${order.created_by_name || '-'}</p>
        </div>
        <div class="bill-meta-group">
          <h4>Customer</h4>
          <p><strong>${order.customer_name}</strong></p>
          <p>${order.customer_email || ''}</p>
          <p>${order.customer_phone || ''}</p>
          <p>${order.customer_address || ''}</p>
        </div>
      </div>
      <table>
        <thead><tr><th>Product</th><th class="text-right">Price</th><th class="text-right">Qty</th><th class="text-right">Subtotal</th></tr></thead>
        <tbody>
          ${order.items.map(i => `
            <tr>
              <td>${i.product_name}</td>
              <td class="text-right">${formatCurrency(i.unit_price)}</td>
              <td class="text-right">${i.quantity}</td>
              <td class="text-right fw-600">${formatCurrency(i.subtotal)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="bill-total">
        <span class="label">Total Amount: </span>
        <span class="amount">${formatCurrency(order.total_amount)}</span>
      </div>
    `;
    } catch (err) { showToast(err.message, 'error'); }
}

function goBack() {
    window.location.href = '/view-orders.html';
}

function printBill() {
    window.print();
}
