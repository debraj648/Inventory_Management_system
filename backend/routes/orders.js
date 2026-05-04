const express = require('express');
const { prepareGet, prepareAll, prepareRun } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

function generateOrderNumber() {
    const prefix = 'ORD';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
}

router.get('/', authenticateToken, (req, res) => {
    try {
        const orders = prepareAll(`
      SELECT o.*, c.name as customer_name, u.name as created_by_name
      FROM orders o
      LEFT JOIN customers c ON c.id = o.customer_id
      LEFT JOIN users u ON u.id = o.created_by
      ORDER BY o.created_at DESC
    `);
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders.' });
    }
});

router.get('/:id', authenticateToken, (req, res) => {
    try {
        const order = prepareGet(`
      SELECT o.*, c.name as customer_name, c.email as customer_email, 
             c.phone as customer_phone, c.address as customer_address,
             u.name as created_by_name
      FROM orders o
      LEFT JOIN customers c ON c.id = o.customer_id
      LEFT JOIN users u ON u.id = o.created_by
      WHERE o.id = ?
    `, [parseInt(req.params.id)]);

        if (!order) return res.status(404).json({ error: 'Order not found.' });

        const items = prepareAll(`
      SELECT oi.*, p.name as product_name
      FROM order_items oi
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
    `, [parseInt(req.params.id)]);

        res.json({ ...order, items });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch order.' });
    }
});

router.post('/', authenticateToken, (req, res) => {
    try {
        const { customer_id, items } = req.body;

        if (!customer_id || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Customer and at least one item are required.' });
        }

        const customer = prepareGet('SELECT id FROM customers WHERE id = ?', [customer_id]);
        if (!customer) return res.status(400).json({ error: 'Invalid customer.' });

        let totalAmount = 0;
        const validatedItems = [];

        for (const item of items) {
            const product = prepareGet('SELECT * FROM products WHERE id = ?', [item.product_id]);
            if (!product) return res.status(400).json({ error: `Product with ID ${item.product_id} not found.` });
            if (product.quantity < item.quantity) {
                return res.status(400).json({ error: `Insufficient stock for ${product.name}. Available: ${product.quantity}` });
            }

            const subtotal = product.price * item.quantity;
            totalAmount += subtotal;
            validatedItems.push({ product_id: product.id, quantity: item.quantity, unit_price: product.price, subtotal });
        }

        const orderNumber = generateOrderNumber();

        const orderResult = prepareRun(
            'INSERT INTO orders (order_number, customer_id, total_amount, status, created_by) VALUES (?, ?, ?, ?, ?)',
            [orderNumber, customer_id, totalAmount, 'completed', req.user.id]
        );
        const orderId = orderResult.lastInsertRowid;

        for (const item of validatedItems) {
            prepareRun(
                'INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, item.unit_price, item.subtotal]
            );
            prepareRun('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.product_id]);
        }

        res.status(201).json({ id: orderId, order_number: orderNumber, total_amount: totalAmount, message: 'Order created successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create order.' });
    }
});

module.exports = router;
