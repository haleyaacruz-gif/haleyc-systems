# Lab 5: Network Request & Response Trace

**Student:** Haley Cruz  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** December 1, 2026

---

## 1. Trace Target & Setup

- **Application Traced:** Digital Message Wall (`labs/lab-05/message-wall/`) running at `http://localhost:3000`
- **Browser & DevTools Used:** Chrome DevTools → Network tab
- **Action(s) Performed:** Loaded `http://localhost:3000`, observed `GET /messages` (`304` and `200`), submitted a valid message (`"lab 5 test message"`), submitted a blank/whitespace-only message, refreshed the page (`Command + R`), and stopped/restarted the server (`Control + C` then `npm start`)

---

## 2. Observed Network Requests (Fill from DevTools Network Tab)

> Record only requests, status codes, payloads, and responses you actually observed while running the app.

| Step | Action in UI | HTTP Method | Request URL / Path | HTTP Status Code | Request Body / Payload | Response Body / Result |
|---|---|---|---|---|---|---|
| 1 | [e.g., Initial page load] | [GET] | [e.g., `/`] | [ ] | [None] | [ ] |
| 2a | Load messages (`GET /messages` cached check) | GET | `http://localhost:3000/messages` | `304 Not Modified` | None | [Record response body if inspected] |
| 2b | Retrieve messages after posting (`GET /messages`) | GET | `http://localhost:3000/messages` | `200` | None | [Record response body if inspected] (Type: `fetch`, Size: `0.7 kB`, Time: `5 ms`) |
| 3 | Submit valid message (`POST /messages`) | POST | `http://localhost:3000/messages` | `201 Created` | `{"content":"lab 5 test message"}` | `{"id":6,"content":"lab 5 test message","created_at":"2026-12-01T12:09:33.409Z"}` — appeared on wall as **Message #6** |
| 4 | Submit blank or whitespace-only message | POST | `http://localhost:3000/messages` | `400 Bad Request` | [Record actual payload if inspected] | [Record actual response body if inspected]; page displayed `"Message content cannot be empty."` and no new message card was added |

### Observed Network Summary (Message Wall Screenshot)
- **Requests:** `32` requests
- **Transferred:** `1.2 MB` transferred
- **Resources:** `1.2 MB` resources

### Observed Details for `GET /messages`
- **Cached Observation (DevTools General Headers):**
  - **Request URL:** `http://localhost:3000/messages`
  - **Request Method:** `GET`
  - **Status Code:** `304 Not Modified`
  - **Remote Address:** `[::1]:3000`
  - **Referrer Policy:** `strict-origin-when-cross-origin`
- **Message Retrieval Observation (Network List after POST):**
  - **Request:** `GET /messages`
  - **Status:** `200`
  - **Type:** `fetch`
  - **Size:** `0.7 kB`
  - **Time:** `5 ms`

### Observed Details for Successful `POST /messages`
- **Request URL:** `http://localhost:3000/messages`
- **Request Method:** `POST`
- **Status Code:** `201 Created`
- **Remote Address:** `[::1]:3000`
- **Request Payload:** `{"content":"lab 5 test message"}`
- **Response Headers:**
  - `Content-Type`: `application/json; charset=utf-8`
  - `Content-Length`: `79`
  - `X-Powered-By`: `Express`
- **Network List Metrics:** Type: `fetch`, Size: `0.3 kB`, Time: `31 ms`
- **UI Result:** Message appeared successfully on the wall as **Message #6**
- **Response Body:** `{"id":6,"content":"lab 5 test message","created_at":"2026-12-01T12:09:33.409Z"}`

### Validation Observation (Blank / Whitespace-Only Message `POST /messages`)
- **Request URL:** `http://localhost:3000/messages`
- **Request Method:** `POST`
- **Status Code:** `400 Bad Request`
- **Remote Address:** `[::1]:3000`
- **Response Headers:**
  - `Content-Type`: `application/json; charset=utf-8`
  - `Content-Length`: `44 bytes`
- **Request Payload:** [Record actual payload if inspected]
- **Response Body:** [Record actual JSON response body if inspected]
- **Observed UI Behavior:** The page displayed `"Message content cannot be empty."` and no new message card was added.

---

## 3. Persistence Verification (What You Observed)

- **Page Refresh Test (`Cmd + R`):** Passed — I refreshed the Message Wall using Command + R. The message `"lab 5 test message"` remained visible on the page after refreshing, confirming that it persisted across a page refresh.
- **Server Restart Test (`Ctrl + C` then `npm start`):** Passed — I stopped the Message Wall server using Control + C, restarted it using `npm start`, and refreshed the browser. The message `"lab 5 test message"` was still visible after restarting the server, confirming that messages persisted in the SQLite database.
- **Persistence Summary:** Both the page refresh test and server restart test passed.
- **Storage Observed:** SQLite database file `labs/lab-05/message-wall/messages.db` (`messages` table with `id`, `content`, `created_at` columns), storing `"lab 5 test message"` across both refresh and server restart.

---

## 4. Request/Response Flow Explanation (In Your Own Words)

When I click Post, the browser sends the message to the server using a POST request. The server validates the message, saves it in the SQLite database, and returns a response containing the saved message. The browser then displays the message.
