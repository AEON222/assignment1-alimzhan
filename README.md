# Assignment 1 — Server-Side Programming Fundamentals with Node.js

A small REST-style JSON API written in pure Node.js (no Express or other frameworks).
Data is stored in `data/tasks.json`.

| | |
|---|---|
| Student | Adil Alimzhan |
| Group | SE-2534 |
| Last digit of student ID | 0 |
| Variant | 0 — Tasks (`/api/tasks`) |

## Resource: Task

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | string | yes | 1–100 characters |
| `description` | string | no | — |
| `status` | string | yes | `todo`, `in-progress` or `done` |
| `dueDate` | string | no | a real date in `YYYY-MM-DD` format |
| `id` | string | set by server | `crypto.randomUUID()` |
| `createdAt`, `updatedAt` | string | set by server | ISO 8601 date-time |

Values for `id`, `createdAt`, `updatedAt` sent by the client are ignored, as are unknown fields.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install     # no runtime dependencies, nothing to download
npm start       # node src/server.js
npm run dev     # node --watch src/server.js (restarts on file changes)
```

The server listens on `process.env.PORT`, or on port `3000` by default.

## Project structure

```
src/
├── server.js     # creates the HTTP server, request logger, top-level error handling
├── router.js     # parses the URL, matches method + path (including :id), 404 / 405
├── handlers.js   # one function per endpoint
├── storage.js    # readAll() / writeAll() with fs/promises
├── validate.js   # validation rules for Tasks
└── utils.js      # sendJson(), sendError(), parseBody(), HttpError
data/tasks.json   # stored records (5 samples included)
postman/assignment1.postman_collection.json
```

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | — |
| GET | `/api/tasks` | List tasks, optional `?status=` filter | 200 | — |
| GET | `/api/tasks/:id` | Get one task | 200 | 404 |
| POST | `/api/tasks` | Create a task | 201 + `Location` | 400 |
| PUT | `/api/tasks/:id` | Replace a task (all required fields) | 200 | 400, 404 |
| PATCH | `/api/tasks/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/tasks/:id` | Delete a task | 204 | 404 |

Unknown paths return `404`. A known path with an unsupported method returns `405` with an `Allow` header.
Unexpected errors return `500` with a generic message.

### curl examples

```bash
# API info
curl http://localhost:3000/

# List all tasks
curl http://localhost:3000/api/tasks

# Filter by status (case-insensitive exact match)
curl "http://localhost:3000/api/tasks?status=todo"

# Get one task
curl http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2

# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Prepare slides","status":"todo","dueDate":"2027-01-25"}'

# Replace a task
curl -X PUT http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2 \
  -H "Content-Type: application/json" \
  -d '{"title":"Set up the project again","status":"in-progress"}'

# Update some fields
curl -X PATCH http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2 \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# Delete a task
curl -X DELETE http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2
```

## Response format

- One record: `{ "data": { ... } }`
- A list: `{ "count": 2, "data": [ ... ] }`
- An error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }`
  (`details` appears only for validation errors)

Every JSON response has the header `Content-Type: application/json; charset=utf-8`.

## Logging

Every request is logged when the response finishes:

```
[2027-01-20T10:15:30.000Z] POST /api/tasks 201 - 12ms
```

## Testing

Import `postman/assignment1.postman_collection.json` into Postman (Collection v2.1).
It has one request per endpoint plus 4 error cases: invalid JSON, validation error,
task not found (404) and unsupported method (405).

## AI usage statement

Claude (Anthropic) was used to help set up the project, write and explain the code,
and prepare this README and the Postman collection. I reviewed and tested the code myself.
