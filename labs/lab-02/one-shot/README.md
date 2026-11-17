# Lab 02: One-Shot Problem Tracker Web App

A client-side issue and problem tracking web application built entirely within a single `index.html` file using plain HTML, CSS, and JavaScript. All problem records persist locally in the browser's `localStorage`.

---

## Features

- **Dashboard Metrics**: Live count cards for total problems, open issues, in-progress tasks, and resolved problems.
- **Problem Management (CRUD)**:
  - **Create**: Add new problems with a title, description, category, priority, status, and assignee.
  - **Read**: View structured problem cards displaying tags and formatted dates.
  - **Update**: Edit details anytime through an intuitive modal or change status directly via card dropdowns.
  - **Delete**: Remove resolved or obsolete problems with a single click (includes confirmation protection).
- **Search & Filtering**:
  - Live keyword search across title, description, category, and assignee.
  - Filter dropdowns by status (*Open, In Progress, Resolved*).
  - Filter dropdowns by priority (*Critical, High, Medium, Low*).
  - Filter dropdowns by category (*Bug, Feature, UI/UX, Performance, Other*).
  - Sort options (*Newest First, Oldest First, Highest Priority, Alphabetical*).
- **Data Persistence & Portability**:
  - Automatically saves all changes to browser `localStorage`.
  - **Export JSON**: Download your records as a backup JSON file.
  - **Import JSON**: Restore or load problem lists from backup files.
  - **Sample Data**: One-click button to preload realistic demo issues.

---

## How to View and Run the App

You can open the app in any standard web browser (Chrome, Safari, Firefox, Edge).

### Option 1: Open Directly in Your Browser (Easiest)

1. Open Finder on your Mac and navigate to:
   ```
   haleyc-systems/labs/lab-02/one-shot/
   ```
2. Double-click [index.html](index.html) to open it in your default web browser.

Alternatively, from your terminal:
```bash
open labs/lab-02/one-shot/index.html
```

---

### Option 2: Run via Local Python Server

If you prefer serving the page through a local development server:

1. Open your terminal in the repository root:
   ```bash
   python3 -m http.server 8000
   ```
2. Open your browser and go to:
   ```
   http://localhost:8000/labs/lab-02/one-shot/
   ```
