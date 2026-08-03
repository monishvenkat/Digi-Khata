import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

let db;

// API Routes

// 1. Get all customers
app.get('/api/customers', async (req, res) => {
  try {
    const customers = await db.all('SELECT * FROM customers ORDER BY name ASC');
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get customer by ID
app.get('/api/customers/:id', async (req, res) => {
  try {
    const customer = await db.get('SELECT * FROM customers WHERE id = ?', req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Create a customer
app.post('/api/customers', async (req, res) => {
  try {
    const { name, phone, balance } = req.body;
    const id = crypto.randomUUID();
    const initialBalance = parseFloat(balance) || 0;

    await db.run(
      'INSERT INTO customers (id, name, phone, balance) VALUES (?, ?, ?, ?)',
      [id, name, phone, initialBalance]
    );

    const newCustomer = await db.get('SELECT * FROM customers WHERE id = ?', id);
    res.status(201).json(newCustomer);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Phone number already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// 4. Get all transactions (with customer names)
app.get('/api/transactions', async (req, res) => {
  try {
    const transactions = await db.all(`
      SELECT t.*, c.name as customerName 
      FROM transactions t
      JOIN customers c ON t.customer_id = c.id
      ORDER BY t.created_at DESC
    `);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Get transactions for a specific customer
app.get('/api/customers/:id/transactions', async (req, res) => {
  try {
    const transactions = await db.all(
      'SELECT * FROM transactions WHERE customer_id = ? ORDER BY date DESC, created_at DESC',
      req.params.id
    );
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Create a transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { customer_id, type, amount, note, date } = req.body;
    
    // Validate
    if (!customer_id || !type || !amount || !date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = crypto.randomUUID();
    const numAmount = parseFloat(amount);

    // Run in a transaction to update both tables
    await db.run('BEGIN TRANSACTION');

    await db.run(
      'INSERT INTO transactions (id, customer_id, type, amount, note, date) VALUES (?, ?, ?, ?, ?, ?)',
      [id, customer_id, type, numAmount, note, date]
    );

    // Update customer balance (Credit increases balance/dues, Payment decreases it)
    const balanceChange = type === 'Credit' ? numAmount : -numAmount;
    await db.run(
      'UPDATE customers SET balance = balance + ? WHERE id = ?',
      [balanceChange, customer_id]
    );

    await db.run('COMMIT');

    const newTransaction = await db.get('SELECT * FROM transactions WHERE id = ?', id);
    res.status(201).json(newTransaction);
  } catch (error) {
    await db.run('ROLLBACK');
    res.status(500).json({ error: error.message });
  }
});

// Initialize DB and start server
const PORT = process.env.PORT || 3000;
initDb().then((database) => {
  db = database;
  app.listen(PORT, () => {
    console.log(\`✅ Express Server running on http://localhost:\${PORT}\`);
  });
}).catch(err => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
