const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

async function startServer() {
    // Initialize database
    const { getDb } = require('./db/database');
    await getDb();

    // Seed database
    const seed = require('./db/seed');
    seed();

    // API Routes
    app.use('/api/auth', require('./routes/auth'));
    app.use('/api/users', require('./routes/users'));
    app.use('/api/categories', require('./routes/categories'));
    app.use('/api/products', require('./routes/products'));
    app.use('/api/customers', require('./routes/customers'));
    app.use('/api/orders', require('./routes/orders'));
    app.use('/api/dashboard', require('./routes/dashboard'));

    // Fallback: serve index.html for any non-API route
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
        }
    });

    app.listen(PORT, () => {
        console.log(`IMS Server running at http://localhost:${PORT}`);
    });
}

startServer().catch(console.error);
