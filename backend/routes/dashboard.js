const express = require('express');
const { prepareGet, prepareAll } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', authenticateToken, (req, res) => {
    try {
        const productCount = prepareGet('SELECT COUNT(*) as count FROM products').count;
        const categoryCount = prepareGet('SELECT COUNT(*) as count FROM categories').count;
        const customerCount = prepareGet('SELECT COUNT(*) as count FROM customers').count;
        const orderCount = prepareGet('SELECT COUNT(*) as count FROM orders').count;
        const totalRevenue = prepareGet('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders').total;
        const lowStockProducts = prepareGet('SELECT COUNT(*) as count FROM products WHERE quantity <= 10').count;

        const recentOrders = prepareAll(`
      SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at,
             c.name as customer_name
      FROM orders o
      LEFT JOIN customers c ON c.id = o.customer_id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

        const topProducts = prepareAll(`
      SELECT p.name, SUM(oi.quantity) as total_sold
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      GROUP BY oi.product_id
      ORDER BY total_sold DESC
      LIMIT 5
    `);

        res.json({ productCount, categoryCount, customerCount, orderCount, totalRevenue, lowStockProducts, recentOrders, topProducts });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch dashboard stats.' });
    }
});

module.exports = router;
