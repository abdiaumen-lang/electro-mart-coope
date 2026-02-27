import sqlite3 from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'electromart.db');
const db = sqlite3(dbPath);

console.log('Initializing database...');

// Create Wilayas Table
db.exec(`
  CREATE TABLE IF NOT EXISTS wilayas (
    code INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    shipping_cost REAL NOT NULL DEFAULT 0,
    estimated_time TEXT NOT NULL DEFAULT '2-3 days',
    is_active INTEGER NOT NULL DEFAULT 1
  );
`);

// Insert some initial Algerian Wilayas
const initWilayas = [
  { code: 16, name: 'Algiers', cost: 400, time: '1-2 days' },
  { code: 31, name: 'Oran', cost: 600, time: '2-3 days' },
  { code: 25, name: 'Constantine', cost: 700, time: '2-3 days' },
  { code: 23, name: 'Annaba', cost: 700, time: '2-3 days' },
  { code: 47, name: 'Ghardaia', cost: 1200, time: '3-5 days' },
];

const insertWilaya = db.prepare('INSERT OR IGNORE INTO wilayas (code, name, shipping_cost, estimated_time) VALUES (?, ?, ?, ?)');
initWilayas.forEach(w => {
  insertWilaya.run(w.code, w.name, w.cost, w.time);
});

// Create Products Table
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    discount_price REAL,
    image TEXT,
    category TEXT
  );
`);

// Insert initial products
const initProducts = [
  { title: 'Samsung 4K Smart TV 55"', price: 125000, discount: 115000, category: 'TV', image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=2070&auto=format&fit=crop' },
  { title: 'LG Washing Machine 9kg', price: 85000, discount: 79000, category: 'Washing', image: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?q=80&w=2039&auto=format&fit=crop' },
  { title: 'Brandt Refrigerator 450L', price: 95000, discount: null, category: 'Kitchen', image: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?q=80&w=1926&auto=format&fit=crop' },
  { title: 'Philips Iron Azur', price: 12000, discount: 9500, category: 'Small Appliances', image: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=2070&auto=format&fit=crop' },
];

const insertProduct = db.prepare('INSERT INTO products (title, price, discount_price, category, image) VALUES (?, ?, ?, ?, ?)');
// Clear existing mock data first for clean init
db.exec('DELETE FROM products');
initProducts.forEach(p => {
  insertProduct.run(p.title, p.price, p.discount, p.category, p.image);
});

// Create Orders Table
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    wilaya_code INTEGER,
    commune TEXT,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(wilaya_code) REFERENCES wilayas(code)
  );
`);

// Insert mock orders
const initOrders = [
  { id: 'ORD-001', name: 'Ahmed B.', phone: '0555123456', wilaya: 16, commune: 'Bab Ezzouar', total: 115400, status: 'DELIVERED' },
  { id: 'ORD-002', name: 'Karim S.', phone: '0666987654', wilaya: 31, commune: 'Es Senia', total: 79600, status: 'SHIPPED' },
  { id: 'ORD-003', name: 'Amine M.', phone: '0777112233', wilaya: 16, commune: 'Hydra', total: 95400, status: 'PENDING' },
  { id: 'ORD-004', name: 'Yacine R.', phone: '0555998877', wilaya: 25, commune: 'El Khroub', total: 104500, status: 'PROCESSING' },
  { id: 'ORD-005', name: 'Said B.', phone: '0666554433', wilaya: 47, commune: 'Metlili', total: 126200, status: 'CANCELLED' },
];

const insertOrder = db.prepare('INSERT INTO orders (id, customer_name, phone, wilaya_code, commune, total_amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
db.exec('DELETE FROM orders');
initOrders.forEach(o => {
  insertOrder.run(o.id, o.name, o.phone, o.wilaya, o.commune, o.total, o.status);
});

// Create Order Items Table
db.exec(`
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    price_at_time REAL NOT NULL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );
`);


console.log('Database initialized successfully with mock data.');
