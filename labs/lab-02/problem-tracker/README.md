# Lab 02: Problem Tracker

A simple client-side problem tracking web application built with plain HTML, CSS, and JavaScript in a single `index.html` file. All records persist locally in the browser's `localStorage`.

---

## Features

- **Add Problems**: Input a problem title, optional description, and frequency rating.
- **Edit Problems**: Click "Edit" on any problem card to load its details into the form, adjust title, description, or frequency, and save changes while preserving the original capture timestamp.
- **Frequency Rating**: Rate how often each issue occurs (Daily, Weekly, Monthly, Rarely) using a dropdown menu, displayed as color-coded badges on cards.
- **View Problems List**: Displays all recorded problems in reverse chronological order (newest first), along with a count badge.
- **Date & Time Logging**: Automatically records and formats the timestamp when a problem is added.
- **Delete Problems**: Remove problems from the list anytime.
- **Data Persistence**: Uses `localStorage` so your problems stay saved even when closing or refreshing the browser.

---

## How to View and Run the App

### Option 1: Open Directly in Your Browser (Quickest)

From your terminal in the repository root:
```bash
open labs/lab-02/problem-tracker/index.html
```

Or locate `index.html` in Finder and double-click to open it in Chrome, Safari, or Firefox.

### Option 2: Run via Local Python Server

1. Open your terminal in the repository root:
   ```bash
   python3 -m http.server 8000
   ```
2. Open your browser and navigate to:
   ```
   http://localhost:8000/labs/lab-02/problem-tracker/
   ```
