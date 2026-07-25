const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.POSTGRES_DB || 'book_db',
});

async function initBookDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      total_copies INT NOT NULL CHECK (total_copies >= 0),
      available_copies INT NOT NULL CHECK (available_copies >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const result = await pool.query('SELECT COUNT(*)::int AS count FROM books;');

  if (result.rows[0].count === 0) {
    const seedBooks = [
      ['Clean Code', 'Robert C. Martin', 4, 2],
      ['Spring in Action', 'Craig Walls', 3, 0],
      ['Design Patterns', 'Erich Gamma', 5, 3],
      ['Effective Java', 'Joshua Bloch', 2, 0],
      ['Java Concurrency in Practice', 'Brian Goetz', 3, 1],
    ];

    for (const [title, author, totalCopies, availableCopies] of seedBooks) {
      await pool.query(
        'INSERT INTO books (title, author, total_copies, available_copies) VALUES ($1, $2, $3, $4)',
        [title, author, totalCopies, availableCopies]
      );
    }
  }
}

module.exports = {
  pool,
  initBookDatabase,
};