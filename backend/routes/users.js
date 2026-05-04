const express = require('express');
const bcrypt = require('bcryptjs');
const { prepareGet, prepareAll, prepareRun } = require('../db/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, requireRole('super_admin'), (req, res) => {
    try {
        const users = prepareAll('SELECT id, name, email, role, created_at FROM users WHERE role = ?', ['admin']);
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch users.' });
    }
});

router.post('/', authenticateToken, requireRole('super_admin'), (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required.' });
        }

        const existing = prepareGet('SELECT id FROM users WHERE email = ?', [email]);
        if (existing) {
            return res.status(400).json({ error: 'Email already exists.' });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        const result = prepareRun('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, 'admin']);

        res.status(201).json({ id: result.lastInsertRowid, name, email, role: 'admin', message: 'Admin user created successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create user.' });
    }
});

router.put('/:id', authenticateToken, requireRole('super_admin'), (req, res) => {
    try {
        const { name, email, password } = req.body;
        const userId = parseInt(req.params.id);

        const user = prepareGet('SELECT * FROM users WHERE id = ? AND role = ?', [userId, 'admin']);
        if (!user) {
            return res.status(404).json({ error: 'Admin user not found.' });
        }

        if (email && email !== user.email) {
            const existing = prepareGet('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
            if (existing) {
                return res.status(400).json({ error: 'Email already exists.' });
            }
        }

        if (password) {
            const hashedPassword = bcrypt.hashSync(password, 10);
            prepareRun('UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?',
                [name || user.name, email || user.email, hashedPassword, userId]);
        } else {
            prepareRun('UPDATE users SET name = ?, email = ? WHERE id = ?',
                [name || user.name, email || user.email, userId]);
        }

        res.json({ message: 'User updated successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update user.' });
    }
});

module.exports = router;
