# Lab 05: Digital Message Wall

A beginner-friendly **Digital Message Wall** built with **Node.js**, **Express**, and **SQLite**. Users can post messages from a web page, and all messages persist in a local SQLite database file (`messages.db`) across page refreshes and server restarts.

---

## Project Structure

```text
labs/lab-05/message-wall/
├── .gitignore          # Keeps node_modules/ and *.db files out of Git
├── package.json        # Project metadata and Express dependency
├── server.js           # Express server, API routes, validation, and SQLite setup
├── public/
│   └── index.html      # Browser UI (HTML form, CSS styles, and fetch() JavaScript)
└── README.md           # Setup and run instructions
```

---

## How It Works (Request/Response Flow)

1. **Browser loads the page**: When you visit `http://localhost:3000`, Express serves `public/index.html`.
2. **Browser fetches existing messages**: On page load, JavaScript calls `fetch('/messages')` (`GET /messages`).
3. **Server queries SQLite**: `server.js` runs `SELECT id, content, created_at FROM messages ORDER BY id DESC` and responds with `200 OK` and a JSON array.
4. **User posts a message**: Typing a message and clicking **Post** triggers `fetch('/messages', { method: 'POST', ... })`.
5. **Server validates & saves**: `server.js` checks that the message is non-empty and under 500 characters, inserts it into the `messages` table, and returns `201 Created` (or `400 Bad Request` if invalid).
6. **Persistence**: Because the data is saved to `messages.db` on disk, refreshing the browser or restarting the server keeps all messages intact.

---

## Prerequisites

- **Node.js v22.5 or newer** (uses Node's built-in `node:sqlite` module; verified on Node `v26.13.0`)
- **npm** (included with Node.js)

---

## Exact Commands to Install and Run

1. Open a terminal and move into the `message-wall` directory:
   ```bash
   cd labs/lab-05/message-wall
   ```

2. Install dependencies (`express`):
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open your web browser and go to:
   ```text
   http://localhost:3000
   ```

To stop the server later, press `Ctrl + C` in your terminal.

---

## API Endpoints

| Method | Path | Request Body | Success Response | Error Responses |
|---|---|---|---|---|
| `GET` | `/messages` | None | `200 OK` — JSON array of `{ id, content, created_at }` | `500` on database failure |
| `POST` | `/messages` | `{ "content": "Hello!" }` | `201 Created` — saved `{ id, content, created_at }` | `400` if empty/invalid/too long; `500` on database failure |

---

## Database Schema

Table: `messages` (stored in `messages.db`)

| Column | Type | Notes |
|---|---|---|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | Unique numeric ID for each message |
| `content` | `TEXT NOT NULL` | The message text |
| `created_at` | `TEXT NOT NULL` | UTC ISO-8601 timestamp when the message was saved |
