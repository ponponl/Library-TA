const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.POSTGRES_DB || 'borrow_db',
});

async function initBorrowDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS borrows (
      id SERIAL PRIMARY KEY,
      book_id INT NOT NULL,
      book_title TEXT NOT NULL,
      borrower_name TEXT NOT NULL,
      borrowed_at DATE NOT NULL DEFAULT CURRENT_DATE,
      due_date DATE NOT NULL,
      returned_at DATE,
      status TEXT NOT NULL
    );
  `);

  const result = await pool.query('SELECT COUNT(*)::int AS count FROM borrows;');

  if (result.rows[0].count === 0) {
    const seedBorrows = [
      [2, 'Spring in Action', 'Nguyen Van A', '2024-05-20', '2024-05-27', null, 'Đang mượn'],
      [4, 'Effective Java', 'Tran Thi B', '2024-05-18', '2024-05-25', '2024-05-24', 'Đã trả'],
      [1, 'Clean Code', 'Le Van C', '2024-05-10', '2024-05-17', '2024-05-16', 'Đã trả'],
      [3, 'Design Patterns', 'Pham Thi D', '2024-05-01', '2024-05-08', '2024-05-07', 'Đã trả'],
    ];

    for (const [bookId, bookTitle, borrowerName, borrowedAt, dueDate, returnedAt, status] of seedBorrows) {
      await pool.query(
        `INSERT INTO borrows (book_id, book_title, borrower_name, borrowed_at, due_date, returned_at, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [bookId, bookTitle, borrowerName, borrowedAt, dueDate, returnedAt, status]
      );
    }
  }
}

module.exports = {
  pool,
  initBorrowDatabase,
};