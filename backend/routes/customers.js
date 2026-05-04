const express = require('express');
const { prepareGet, prepareAll, prepareRun } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
    try {
        const customers = prepareAll(`
      SELECT c.*, COUNT(o.id) as order_count 
      FROM customers c 
      LEFT JOIN orders o ON o.customer_id = c.id 
      GROUP BY c.id 
      ORDER BY c.created_at DESC
    `);
        res.json(customers);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch customers.' });
    }
});

router.post('/', authenticateToken, (req, res) => {
    try {
        const { name, email, phone, address } = req.body;
        if (!name) return res.status(400).json({ error: 'Customer name is required.' });

        const result = prepareRun(
            'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
            [name, email || '', phone || '', address || '']
        );

        res.status(201).json({ id: result.lastInsertRowid, name, email, phone, address, message: 'Customer created successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create customer.' });
    }
});

router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { name, email, phone, address } = req.body;
        const custId = parseInt(req.params.id);

        const customer = prepareGet('SELECT * FROM customers WHERE id = ?', [custId]);
        if (!customer) return res.status(404).json({ error: 'Customer not found.' });

        prepareRun('UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?', [
            name || customer.name,
            email !== undefined ? email : customer.email,
            phone !== undefined ? phone : customer.phone,
            address !== undefined ? address : customer.address,
            custId
        ]);

        res.json({ message: 'Customer updated successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update customer.' });
    }
});

module.exports = router;
