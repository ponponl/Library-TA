require('dotenv').config();

const cors = require('cors');
const express = require('express');
const { initBookDatabase, pool } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

function mapBook(row) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    totalCopies: row.total_copies,
    availableCopies: row.available_copies,
    status: row.available_copies > 0 ? 'Còn sách' : 'Đã mượn',
  };
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'book-service' });
});

app.get('/books', async (_req, res) => {
  const result = await pool.query('SELECT * FROM books ORDER BY id ASC');
  res.json(result.rows.map(mapBook));
});

app.get('/books/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM books WHERE id = $1', [req.params.id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ message: 'Book not found' });
  }

  res.json(mapBook(result.rows[0]));
});

app.put('/books/:id/borrow', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query('SELECT * FROM books WHERE id = $1 FOR UPDATE', [req.params.id]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Book not found' });
    }

    const book = result.rows[0];

    if (book.available_copies <= 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'No available copies' });
    }

    const updated = await client.query(
      'UPDATE books SET available_copies = available_copies - 1 WHERE id = $1 RETURNING *',
      [req.params.id]
    );

    await client.query('COMMIT');
    res.json(mapBook(updated.rows[0]));
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: 'Failed to borrow book', error: error.message });
  } finally {
    client.release();
  }
});

async function start() {
  await initBookDatabase();
  app.listen(port, () => {
    console.log(`Book service listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Book service failed to start', error);
  process.exit(1);
});