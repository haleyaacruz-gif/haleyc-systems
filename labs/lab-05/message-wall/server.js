// ============================================================================
// Digital Message Wall - Backend Server (Node.js + Express + SQLite)
// ============================================================================
// Request/Response Flow Overview:
// 1. A user opens http://localhost:3000 in their browser.
// 2. Express serves the static HTML/CSS/JS file from the "public/" folder.
// 3. The frontend JavaScript sends HTTP requests to this server:
//    - GET /messages  -> asks the server for all saved messages
//    - POST /messages -> sends a new message to be validated and saved
// 4. This server reads/writes data in the SQLite database file (messages.db)
//    so messages persist even after refreshing the page or restarting Node.
// 5. The server sends back JSON data along with an HTTP status code
//    (200 OK, 201 Created, 400 Bad Request, or 500 Internal Server Error).
// ============================================================================

const express = require('express');
const path = require('path');
// Node.js (v22.5+) includes a built-in SQLite module ("node:sqlite"),
// so we can use a real SQLite database file without compiling native add-ons.
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_MESSAGE_LENGTH = 500;

// ----------------------------------------------------------------------------
// 1. Database Setup (SQLite)
// ----------------------------------------------------------------------------
// Open (or create, if it does not exist yet) a local SQLite file named
// "messages.db" inside this folder (or DB_PATH if overridden for testing).
const dbPath = process.env.DB_PATH || path.join(__dirname, 'messages.db');
const db = new DatabaseSync(dbPath);

// Create the "messages" table on startup if it is not already there.
// Columns:
//   - id: unique integer ID generated automatically for each message
//   - content: the text of the message (cannot be NULL)
//   - created_at: UTC ISO-8601 timestamp string recording when it was saved
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// Prepared statements reuse compiled SQL and safely bind user values with "?",
// which prevents SQL injection attacks.
const selectAllMessagesStmt = db.prepare(`
  SELECT id, content, created_at
  FROM messages
  ORDER BY id DESC
`);

const insertMessageStmt = db.prepare(`
  INSERT INTO messages (content, created_at)
  VALUES (?, ?)
`);

const selectMessageByIdStmt = db.prepare(`
  SELECT id, content, created_at
  FROM messages
  WHERE id = ?
`);

// ----------------------------------------------------------------------------
// 2. Middleware (runs before route handlers)
// ----------------------------------------------------------------------------
// Parse incoming JSON request bodies (e.g., { "content": "Hello!" })
// and URL-encoded form bodies, attaching the parsed object to req.body.
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Handle malformed JSON in request bodies cleanly with a 400 status code
// instead of returning a generic HTML error page.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON format in request body.' });
  }
  next(err);
});

// Serve static frontend files (like public/index.html) at http://localhost:3000
app.use(express.static(path.join(__dirname, 'public')));

// ----------------------------------------------------------------------------
// 3. API Routes (Endpoints)
// ----------------------------------------------------------------------------

// GET /messages
// Purpose: Retrieve all persisted messages from SQLite, newest first.
// Responses:
//   - 200 OK: returns a JSON array of message objects
//   - 500 Internal Server Error: if the database query fails
app.get('/messages', (req, res) => {
  try {
    const messages = selectAllMessagesStmt.all();
    res.status(200).json(messages);
  } catch (error) {
    console.error('Database error while fetching messages:', error);
    res.status(500).json({ error: 'Could not load messages from the database.' });
  }
});

// POST /messages
// Purpose: Validate a new message, save it to SQLite, and return the saved row.
// Expected JSON body: { "content": "Your message text" }
// Responses:
//   - 201 Created: returns the newly saved message object (with id & created_at)
//   - 400 Bad Request: if content is missing, blank, not a string, or too long
//   - 500 Internal Server Error: if saving to SQLite fails
app.post('/messages', (req, res) => {
  const rawContent = req.body && req.body.content;

  // Basic input validation
  if (rawContent === undefined || rawContent === null) {
    return res.status(400).json({ error: 'Message content cannot be empty.' });
  }

  if (typeof rawContent !== 'string') {
    return res.status(400).json({ error: 'Message content must be text.' });
  }

  const trimmedContent = rawContent.trim();

  if (trimmedContent.length === 0) {
    return res.status(400).json({ error: 'Message content cannot be empty.' });
  }

  if (trimmedContent.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`
    });
  }

  try {
    const createdAt = new Date().toISOString();
    const result = insertMessageStmt.run(trimmedContent, createdAt);
    const savedMessage = selectMessageByIdStmt.get(result.lastInsertRowid);

    // 201 Created tells the browser a new database record was successfully created.
    res.status(201).json(savedMessage);
  } catch (error) {
    console.error('Database error while saving message:', error);
    res.status(500).json({ error: 'Could not save your message to the database.' });
  }
});

// ----------------------------------------------------------------------------
// 4. Start the HTTP Server
// ----------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Digital Message Wall running at http://localhost:${PORT}`);
  console.log(`SQLite database file: ${dbPath}`);
});
