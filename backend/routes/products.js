const express = require('express');
const { prepareGet, prepareAll, prepareRun } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
    try {
        const products = prepareAll(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON c.id = p.category_id 
      ORDER BY p.created_at DESC
    `);
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch products.' });
    }
});

router.get('/:id', authenticateToken, (req, res) => {
    try {
        const product = prepareGet(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON c.id = p.category_id 
      WHERE p.id = ?
    `, [parseInt(req.params.id)]);

        if (!product) return res.status(404).json({ error: 'Product not found.' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch product.' });
    }
});

router.post('/', authenticateToken, (req, res) => {
    try {
        const { name, category_id, price, quantity, description } = req.body;
        if (!name || !category_id || price === undefined) {
            return res.status(400).json({ error: 'Name, category, and price are required.' });
        }

        const category = prepareGet('SELECT id FROM categories WHERE id = ?', [category_id]);
        if (!category) return res.status(400).json({ error: 'Invalid category.' });

        const result = prepareRun(
            'INSERT INTO products (name, category_id, price, quantity, description) VALUES (?, ?, ?, ?, ?)',
            [name, category_id, price, quantity || 0, description || '']
        );

        res.status(201).json({ id: result.lastInsertRowid, name, category_id, price, quantity: quantity || 0, description, message: 'Product created successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create product.' });
    }
});

router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { name, category_id, price, quantity, description } = req.body;
        const prodId = parseInt(req.params.id);

        const product = prepareGet('SELECT * FROM products WHERE id = ?', [prodId]);
        if (!product) return res.status(404).json({ error: 'Product not found.' });

        if (category_id) {
            const category = prepareGet('SELECT id FROM categories WHERE id = ?', [category_id]);
            if (!category) return res.status(400).json({ error: 'Invalid category.' });
        }

        prepareRun(
            'UPDATE products SET name = ?, category_id = ?, price = ?, quantity = ?, description = ? WHERE id = ?',
            [
                name || product.name,
                category_id || product.category_id,
                price !== undefined ? price : product.price,
                quantity !== undefined ? quantity : product.quantity,
                description !== undefined ? description : product.description,
                prodId
            ]
        );

        res.json({ message: 'Product updated successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update product.' });
    }
});

router.delete('/:id', authenticateToken, (req, res) => {
    try {
        const prodId = parseInt(req.params.id);
        const product = prepareGet('SELECT * FROM products WHERE id = ?', [prodId]);
        if (!product) return res.status(404).json({ error: 'Product not found.' });

        const inOrder = prepareGet('SELECT id FROM order_items WHERE product_id = ?', [prodId]);
        if (inOrder) return res.status(400).json({ error: 'Cannot delete product that is part of an order.' });

        prepareRun('DELETE FROM products WHERE id = ?', [prodId]);
        res.json({ message: 'Product deleted successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete product.' });
    }
});

module.exports = router;
