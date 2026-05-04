document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    setupSidebar('dashboard');

    try {
        const stats = await api_get('/dashboard/stats');

        document.getElementById('statProducts').textContent = stats.productCount;
        document.getElementById('statCategories').textContent = stats.categoryCount;
        document.getElementById('statCustomers').textContent = stats.customerCount;
        document.getElementById('statOrders').textContent = stats.orderCount;
        document.getElementById('statRevenue').textContent = formatCurrency(stats.totalRevenue);
        document.getElementById('statLowStock').textContent = stats.lowStockProducts;

        // Recent orders
        const tbody = document.getElementById('recentOrdersBody');
        if (stats.recentOrders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted" style="padding:2rem">No orders yet</td></tr>';
        } else {
            tbody.innerHTML = stats.recentOrders.map(o => `
        <tr class="clickable" onclick="window.location.href='/view-orders.html?id=${o.id}'">
          <td><span class="fw-600">${o.order_number}</span></td>
          <td>${o.customer_name}</td>
          <td class="fw-600 text-primary">${formatCurrency(o.total_amount)}</td>
          <td><span class="badge badge-success">${o.status}</span></td>
          <td>${formatDate(o.created_at)}</td>
        </tr>
      `).join('');
        }

        // Top products
        const topBody = document.getElementById('topProductsBody');
        if (stats.topProducts.length === 0) {
            topBody.innerHTML = '<tr><td colspan="2" class="text-center text-muted" style="padding:2rem">No data</td></tr>';
        } else {
            topBody.innerHTML = stats.topProducts.map((p, i) => `
        <tr>
          <td><span class="fw-600">${p.name}</span></td>
          <td class="text-right fw-600">${p.total_sold} sold</td>
        </tr>
      `).join('');
        }
    } catch (err) {
        showToast(err.message, 'error');
    }
});
