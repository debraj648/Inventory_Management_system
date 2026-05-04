const { prepareGet, prepareRun } = require('./database');
const bcrypt = require('bcryptjs');

function seed() {
    const existingAdmin = prepareGet('SELECT id FROM users WHERE email = ?', ['admin@ims.com']);
    if (existingAdmin) {
        console.log('Database already seeded.');
        return;
    }

    console.log('Seeding database...');

    // Create super admin
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    prepareRun('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Super Admin', 'admin@ims.com', hashedPassword, 'super_admin']);

    // Create a sample admin
    const adminPassword = bcrypt.hashSync('admin123', 10);
    prepareRun('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['John Admin', 'john@ims.com', adminPassword, 'admin']);

    // Create sample categories
    const categories = [
        ['Electronics', 'Electronic devices and accessories'],
        ['Clothing', 'Apparel and fashion items'],
        ['Furniture', 'Home and office furniture'],
        ['Stationery', 'Office and school supplies'],
        ['Groceries', 'Food and household essentials']
    ];
    categories.forEach(c => prepareRun('INSERT INTO categories (name, description) VALUES (?, ?)', c));

    // Create sample products
    const products = [
        ['Laptop', 1, 899.99, 25, 'High-performance laptop'],
        ['Wireless Mouse', 1, 29.99, 150, 'Ergonomic wireless mouse'],
        ['USB-C Hub', 1, 49.99, 80, '7-in-1 USB-C hub'],
        ['T-Shirt', 2, 19.99, 200, 'Cotton round-neck t-shirt'],
        ['Jeans', 2, 49.99, 100, 'Slim-fit denim jeans'],
        ['Office Chair', 3, 299.99, 30, 'Ergonomic office chair'],
        ['Standing Desk', 3, 499.99, 15, 'Adjustable standing desk'],
        ['Notebook', 4, 4.99, 500, 'A5 ruled notebook'],
        ['Pen Set', 4, 12.99, 300, 'Premium ballpoint pen set'],
        ['Rice (5kg)', 5, 8.99, 100, 'Basmati rice 5kg pack']
    ];
    products.forEach(p => prepareRun('INSERT INTO products (name, category_id, price, quantity, description) VALUES (?, ?, ?, ?, ?)', p));

    // Create sample customers
    const customers = [
        ['Alice Johnson', 'alice@example.com', '555-0101', '123 Main St, Springfield'],
        ['Bob Smith', 'bob@example.com', '555-0102', '456 Oak Ave, Shelbyville'],
        ['Carol Williams', 'carol@example.com', '555-0103', '789 Pine Rd, Capital City'],
        ['David Brown', 'david@example.com', '555-0104', '321 Elm St, Ogdenville'],
        ['Eva Martinez', 'eva@example.com', '555-0105', '654 Birch Ln, North Haverbrook']
    ];
    customers.forEach(c => prepareRun('INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)', c));

    console.log('Database seeded successfully!');
}

module.exports = seed;
