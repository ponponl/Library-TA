# Library Microservices Lab

Minimal implementation for the assignment:

- Book Service with its own PostgreSQL database
- Borrow Service with its own PostgreSQL database
- React frontend showing book list and borrow history
- Docker Compose for one-command startup

## Run with Docker

```bash
docker compose up --build
```

Open the app at http://localhost:3000

API endpoints:

- Book Service: http://localhost:3001
- Borrow Service: http://localhost:3002

## Services

Book Service:

- `GET /books`
- `GET /books/:id`
- `PUT /books/:id/borrow`

Borrow Service:

- `POST /borrow`
- `GET /borrows`

The borrow flow is:

1. Frontend calls Borrow Service.
2. Borrow Service calls Book Service to borrow one copy atomically.
3. If successful, Borrow Service stores the borrow record in its own database.
4. Frontend refreshes both tables.

## Local development without Docker

Each service has its own `package.json`. Install dependencies in each folder and run the corresponding `npm start` script.