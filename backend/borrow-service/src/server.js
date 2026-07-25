require('dotenv').config();

const cors = require('cors');
const express = require('express');
const { initBorrowDatabase, pool } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3002);
const bookServiceUrl = process.env.BOOK_SERVICE_URL || 'http://localhost:3001';

app.use(cors());
app.use(express.json());

function mapBorrow(row) {
  return {
    id: row.id,
    bookId: row.book_id,
    bookTitle: row.book_title,
    borrowerName: row.borrower_name,
    borrowedAt: row.borrowed_at,
    dueDate: row.due_date,
    returnedAt: row.returned_at,
    status: row.status,
  };
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'borrow-service' });
});

app.get('/borrows', async (_req, res) => {
  const result = await pool.query('SELECT * FROM borrows ORDER BY borrowed_at DESC, id DESC');
  res.json(result.rows.map(mapBorrow));
});

app.post('/borrow', async (req, res) => {
  const bookId = Number(req.body.bookId);
  const borrowerName = (req.body.borrowerName || 'Sinh viên').trim() || 'Sinh viên';

  if (!Number.isInteger(bookId) || bookId <= 0) {
    return res.status(400).json({ message: 'bookId is required' });
  }

  try {
    const bookResponse = await fetch(`${bookServiceUrl}/books/${bookId}/borrow`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });

    const bookData = await bookResponse.json();

    if (!bookResponse.ok) {
      return res.status(bookResponse.status).json(bookData);
    }

    const borrowedAt = new Date();
    const dueDate = new Date(borrowedAt);
    dueDate.setDate(dueDate.getDate() + 7);

    const insertResult = await pool.query(
      `INSERT INTO borrows (book_id, book_title, borrower_name, borrowed_at, due_date, returned_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [bookId, bookData.title, borrowerName, borrowedAt, dueDate, null, 'Đang mượn']
    );

    res.status(201).json({
      message: 'Borrow created successfully',
      book: bookData,
      borrow: mapBorrow(insertResult.rows[0]),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create borrow', error: error.message });
  }
});

async function start() {
  await initBorrowDatabase();
  app.listen(port, () => {
    console.log(`Borrow service listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Borrow service failed to start', error);
  process.exit(1);
});