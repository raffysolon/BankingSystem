const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'banking_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

app.get('/api/accounts', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, type, balance FROM accounts ORDER BY created_at DESC');
    res.json({ accounts: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/accounts', async (req, res) => {
  try {
    const { id, name, type, balance } = req.body;
    if (!id || !name || !type) {
      return res.status(400).json({ error: 'Missing required account fields.' });
    }
    await pool.query('INSERT INTO accounts (id, name, type, balance) VALUES (?, ?, ?, ?)', [id, name, type, balance || 0]);
    res.status(201).json({ message: 'Account created.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/accounts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM accounts WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Account not found.' });
    }
    res.json({ message: 'Account deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bills', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, company, amount, due_date FROM bills ORDER BY created_at DESC');
    res.json({ bills: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/transfer', async (req, res) => {
  const { fromId, toId, amount } = req.body;
  if (!fromId || !toId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid transfer payload.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [fromRows] = await connection.query('SELECT balance FROM accounts WHERE id = ? FOR UPDATE', [fromId]);
    const [toRows] = await connection.query('SELECT balance FROM accounts WHERE id = ? FOR UPDATE', [toId]);

    if (!fromRows.length || !toRows.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'Account not found.' });
    }

    const fromBalance = Number(fromRows[0].balance);
    if (amount > fromBalance) {
      await connection.rollback();
      return res.status(400).json({ error: 'Insufficient balance.' });
    }

    await connection.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amount, fromId]);
    await connection.query('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, toId]);
    await connection.commit();

    res.json({ message: 'Transfer successful.' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

app.post('/api/pay-bill', async (req, res) => {
  const { accountId, billId } = req.body;
  if (!accountId || !billId) {
    return res.status(400).json({ error: 'Missing account or bill ID.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [accountRows] = await connection.query('SELECT balance FROM accounts WHERE id = ? FOR UPDATE', [accountId]);
    const [billRows] = await connection.query('SELECT amount FROM bills WHERE id = ?', [billId]);

    if (!accountRows.length || !billRows.length) {
      await connection.rollback();
      return res.status(404).json({ error: 'Account or bill not found.' });
    }

    const balance = Number(accountRows[0].balance);
    const amount = Number(billRows[0].amount);
    if (amount > balance) {
      await connection.rollback();
      return res.status(400).json({ error: 'Insufficient balance to pay bill.' });
    }

    await connection.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amount, accountId]);
    await connection.commit();

    res.json({ message: 'Bill paid successfully.' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Banking server running on http://localhost:${port}`);
});
