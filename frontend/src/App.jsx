import { useEffect, useMemo, useState } from 'react';

const BOOK_API_URL = import.meta.env.VITE_BOOK_API_URL || 'http://localhost:3001';
const BORROW_API_URL = import.meta.env.VITE_BORROW_API_URL || 'http://localhost:3002';

function formatDate(value) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  return new Intl.DateTimeFormat('vi-VN').format(date);
}

function App() {
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingBookId, setSavingBookId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const bookCount = useMemo(() => books.length, [books]);

  function formatBookQuantity(book) {
    const totalCopies = book.totalCopies ?? book.availableCopies ?? 0;
    const availableCopies = book.availableCopies ?? 0;

    return `${availableCopies}/${totalCopies}`;
  }

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [booksResponse, borrowsResponse] = await Promise.all([
        fetch(`${BOOK_API_URL}/books`),
        fetch(`${BORROW_API_URL}/borrows`),
      ]);

      if (!booksResponse.ok) {
        throw new Error('Cannot load books');
      }

      if (!borrowsResponse.ok) {
        throw new Error('Cannot load borrow history');
      }

      setBooks(await booksResponse.json());
      setBorrows(await borrowsResponse.json());
    } catch (loadError) {
      setError(loadError.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBorrow(book) {
    setSavingBookId(book.id);
    setMessage('');
    setError('');

    try {
      const response = await fetch(`${BORROW_API_URL}/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id, borrowerName: 'Sinh viên' }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || 'Borrow failed');
      }

      setMessage(`Đã mượn ${payload.borrow.bookTitle}`);
      await loadData();
    } catch (borrowError) {
      setError(borrowError.message || 'Borrow failed');
    } finally {
      setSavingBookId(null);
    }
  }

  return (
    <div className="app-shell">
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />

      <main className="content">
        <section className="hero">
          <div>
            <p className="eyebrow">Lab 01 - Microservices</p>
            <h1>Library dashboard</h1>
            <p className="subtitle">
              One page, two services, separate databases, and a simple borrow flow that matches the assignment.
            </p>
          </div>

          <div className="stats-card">
            <div>
              <span className="stat-label">Books</span>
              <strong>{bookCount}</strong>
            </div>
            <div>
              <span className="stat-label">Borrow records</span>
              <strong>{borrows.length}</strong>
            </div>
          </div>
        </section>

        {message ? <div className="alert success">{message}</div> : null}
        {error ? <div className="alert error">{error}</div> : null}

        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">DANH SÁCH SÁCH</p>
              <h2>Book list</h2>
            </div>
            <button className="ghost-button" onClick={loadData} type="button">
              Refresh
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên sách</th>
                  <th>Tác giả</th>
                  <th>Số lượng</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-cell">Đang tải dữ liệu...</td>
                  </tr>
                ) : books.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-cell">Không có sách nào</td>
                  </tr>
                ) : (
                  books.map((book) => (
                    <tr key={book.id}>
                      <td>{book.id}</td>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>{formatBookQuantity(book)}</td>
                      <td>
                        <span className={`badge ${book.availableCopies > 0 ? 'badge-available' : 'badge-borrowed'}`}>
                          {book.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="primary-button"
                          type="button"
                          disabled={book.availableCopies <= 0 || savingBookId === book.id}
                          onClick={() => handleBorrow(book)}
                        >
                          {savingBookId === book.id ? 'Đang xử lý...' : 'Mượn'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">LỊCH SỬ MƯỢN</p>
              <h2>Borrow history</h2>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Book ID</th>
                  <th>Tên sách</th>
                  <th>Ngày mượn</th>
                  <th>Ngày trả dự kiến</th>
                  <th>Ngày trả thực tế</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="empty-cell">Đang tải dữ liệu...</td>
                  </tr>
                ) : borrows.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-cell">Chưa có lịch sử mượn</td>
                  </tr>
                ) : (
                  borrows.map((borrow) => (
                    <tr key={borrow.id}>
                      <td>{borrow.id}</td>
                      <td>{borrow.bookId}</td>
                      <td>{borrow.bookTitle}</td>
                      <td>{formatDate(borrow.borrowedAt)}</td>
                      <td>{formatDate(borrow.dueDate)}</td>
                      <td>{formatDate(borrow.returnedAt)}</td>
                      <td>
                        <span className={`badge ${borrow.status === 'Đang mượn' ? 'badge-pending' : 'badge-success'}`}>
                          {borrow.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;