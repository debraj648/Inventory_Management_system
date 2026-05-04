let cart = [];
let productsList = [];
let customersList = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireAuth()) return;
    setupSidebar('orders');

    try {
        [productsList, customersList] = await Promise.all([api_get('/products'), api_get('/customers')]);
        const custSelect = document.getElementById('orderCustomer');
        custSelect.innerHTML = '<option value="">Select Customer</option>' +
            customersList.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (err) { showToast(err.message, 'error'); }

    const searchInput = document.getElementById('productSearch');
    const resultsDiv = document.getElementById('searchResults');

    searchInput.addEventListener('input', () => {
        const q = searchInput.value.toLowerCase().trim();
        if (q.length < 1) { resultsDiv.classList.remove('show'); return; }
        const filtered = productsList.filter(p => p.name.toLowerCase().includes(q) && p.quantity > 0);
        if (filtered.length === 0) {
            resultsDiv.innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-muted)">No products found</div>';
        } else {
            resultsDiv.innerHTML = filtered.map(p => `
        <div class="search-result-item" onclick="addToCart(${p.id})">
          <div><strong>${p.name}</strong> <span class="product-stock">(Stock: ${p.quantity})</span></div>
          <span class="product-price">${formatCurrency(p.price)}</span>
        </div>
      `).join('');
        }
        resultsDiv.classList.add('show');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.product-search')) resultsDiv.classList.remove('show');
    });

    document.getElementById('btnConfirmOrder').addEventListener('click', confirmOrder);
});

function addToCart(productId) {
    const product = productsList.find(p => p.id === productId);
    if (!product) return;
    const existing = cart.find(item => item.product_id === productId);
    if (existing) {
        if (existing.quantity >= product.quantity) {
            showToast(`Only ${product.quantity} in stock`, 'error'); return;
        }
        existing.quantity++;
    } else {
        cart.push({ product_id: product.id, name: product.name, price: product.price, quantity: 1, maxQty: product.quantity });
    }
    document.getElementById('searchResults').classList.remove('show');
    document.getElementById('productSearch').value = '';
    renderCart();
}

function updateQty(productId, delta) {
    const item = cart.find(i => i.product_id === productId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) { cart = cart.filter(i => i.product_id !== productId); }
    else if (item.quantity > item.maxQty) { showToast(`Only ${item.maxQty} in stock`, 'error'); item.quantity = item.maxQty; }
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(i => i.product_id !== productId);
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const btnConfirm = document.getElementById('btnConfirmOrder');

    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart"><div class="icon">🛒</div><p>Cart is empty</p></div>';
        totalEl.textContent = '$0.00';
        btnConfirm.disabled = true;
        return;
    }

    btnConfirm.disabled = false;
    let total = 0;
    container.innerHTML = cart.map(item => {
        const sub = item.price * item.quantity;
        total += sub;
        return `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatCurrency(item.price)} each</div>
        </div>
        <div class="cart-item-qty">
          <button onclick="updateQty(${item.product_id}, -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="updateQty(${item.product_id}, 1)">+</button>
        </div>
        <div class="cart-item-subtotal">${formatCurrency(sub)}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.product_id})">✕</button>
      </div>`;
    }).join('');
    totalEl.textContent = formatCurrency(total);
}

async function confirmOrder() {
    const customerId = parseInt(document.getElementById('orderCustomer').value);
    if (!customerId) { showToast('Please select a customer.', 'error'); return; }
    if (cart.length === 0) { showToast('Cart is empty.', 'error'); return; }

    try {
        const data = await api_post('/orders', {
            customer_id: customerId,
            items: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
        });
        showToast(`Order ${data.order_number} created! Total: ${formatCurrency(data.total_amount)}`);
        cart = [];
        renderCart();
        document.getElementById('orderCustomer').value = '';
        productsList = await api_get('/products');
    } catch (err) { showToast(err.message, 'error'); }
}
