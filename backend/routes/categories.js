const express = require('express');
const { prepareGet, prepareAll, prepareRun } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
    try {
        const categories = prepareAll(`
      SELECT c.*, COUNT(p.id) as product_count 
      FROM categories c 
      LEFT JOIN products p ON p.category_id = c.id 
      GROUP BY c.id 
      ORDER BY c.created_at DESC
    `);
        res.json(categories);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch categories.' });
    }
});

router.post('/', authenticateToken, (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Category name is required.' });
        }

        const existing = prepareGet('SELECT id FROM categories WHERE name = ?', [name]);
        if (existing) {
            return res.status(400).json({ error: 'Category already exists.' });
        }

        const result = prepareRun('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description || '']);
        res.status(201).json({ id: result.lastInsertRowid, name, description, message: 'Category created successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create category.' });
    }
});

router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { name, description } = req.body;
        const catId = parseInt(req.params.id);

        const category = prepareGet('SELECT * FROM categories WHERE id = ?', [catId]);
        if (!category) {
            return res.status(404).json({ error: 'Category not found.' });
        }

        if (name && name !== category.name) {
            const existing = prepareGet('SELECT id FROM categories WHERE name = ? AND id != ?', [name, catId]);
            if (existing) {
                return res.status(400).json({ error: 'Category name already exists.' });
            }
        }

        prepareRun('UPDATE categories SET name = ?, description = ? WHERE id = ?',
            [name || category.name, description !== undefined ? description : category.description, catId]);
        res.json({ message: 'Category updated successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update category.' });
    }
});

module.exports = router;
