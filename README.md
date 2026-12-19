# Assignment 1 - Expenses API (Node.js, no frameworks)

| Field                    | Value                         |
| ------------------------ | ----------------------------- |
| Full name                | Sharafitdin Alina             |
| Group                    | SE2532                        |
| Last digit of student ID | 9 (ID 252949)                 |
| Variant                  | 9 - Expenses, `/api/expenses` |

A small JSON REST API built with the Node.js built-in `http` module only. Data is stored in `data/expenses.json`.

## Install and run

```bash
npm install      # no dependencies to install
npm start        # http://localhost:3000 (or PORT from the environment)
npm run dev      # restarts on file changes (node --watch)
```

Requires Node.js 22 or newer.

## Endpoints

Expense fields: `description` (string), `amount` (number > 0), `category` (string), `date` (YYYY-MM-DD).
The server sets `id`, `createdAt`, `updatedAt`.

On Windows PowerShell use `curl.exe` instead of `curl`.

| Method | Path                | Description                        | curl example                                                                                                                                                            |
| ------ | ------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/`                 | API info                           | `curl http://localhost:3000/`                                                                                                                                           |
| GET    | `/api/expenses`     | List, optional `?category=` filter | `curl "http://localhost:3000/api/expenses?category=food"`                                                                                                               |
| GET    | `/api/expenses/:id` | Get one                            | `curl http://localhost:3000/api/expenses/<id>`                                                                                                                          |
| POST   | `/api/expenses`     | Create (201 + Location)            | `curl -X POST http://localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"description":"Coffee","amount":1200,"category":"food","date":"2026-12-18"}'` |
| PUT    | `/api/expenses/:id` | Replace, all fields required       | `curl -X PUT http://localhost:3000/api/expenses/<id> -H "Content-Type: application/json" -d '{"description":"Tea","amount":900,"category":"food","date":"2026-12-18"}'` |
| PATCH  | `/api/expenses/:id` | Update sent fields only            | `curl -X PATCH http://localhost:3000/api/expenses/<id> -H "Content-Type: application/json" -d '{"amount":1500}'`                                                        |
| DELETE | `/api/expenses/:id` | Delete (204)                       | `curl -X DELETE http://localhost:3000/api/expenses/<id>`                                                                                                                |

Unknown path: 404. Known path with an unsupported method: 405 with an `Allow` header.

## Project structure

```
src/server.js     server, logger, top-level error handling
src/router.js     matches method + path (with :id) to a handler
src/handlers.js   one function per endpoint
src/storage.js    readAll() / writeAll() with fs/promises
src/validate.js   validation rules for expenses
src/utils.js      sendJson(), readBody(), parseJsonObject(), HttpError
data/expenses.json  sample data
postman/assignment1.postman_collection.json
```

## AI usage statement

I used Claude (Anthropic) in places where I had questions.
