# Assignment 1 — Server-Side Programming Fundamentals with Node.js

- Name: Adil Alimzhan
- Group: SE-2534
- Last digit of student ID: 0
- Variant: 0 — Tasks (`/api/tasks`)

## Install and run

```bash
npm install
npm start
npm run dev
```

## Endpoints

| Method | Path | curl example |
|---|---|---|
| GET | `/` | `curl http://localhost:3000/` |
| GET | `/api/tasks` | `curl "http://localhost:3000/api/tasks?status=todo"` |
| GET | `/api/tasks/:id` | `curl http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2` |
| POST | `/api/tasks` | `curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Prepare slides","status":"todo"}'` |
| PUT | `/api/tasks/:id` | `curl -X PUT http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2 -H "Content-Type: application/json" -d '{"title":"New title","status":"done"}'` |
| PATCH | `/api/tasks/:id` | `curl -X PATCH http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2 -H "Content-Type: application/json" -d '{"status":"done"}'` |
| DELETE | `/api/tasks/:id` | `curl -X DELETE http://localhost:3000/api/tasks/e51fbf35-a187-4ef2-a357-7f11993111d2` |

## AI usage statement

Claude (Anthropic) was used to help write and explain the code, the README and the Postman collection. I reviewed and tested the code myself.
