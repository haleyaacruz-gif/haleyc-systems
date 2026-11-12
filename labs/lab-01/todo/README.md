# Lab 01: Streamlit To-Do List App

A clean, beginner-friendly to-do list web application built using Python and Streamlit, with local JSON-based data persistence.

## Features

- **Add Tasks**: Enter new items with a clean submission form.
- **Toggle Completion**: Check off tasks with visual strikethrough styling and progress metrics.
- **Delete Tasks**: Remove tasks permanently with the trash button.
- **Filtering**: View all tasks, only active tasks, or only completed tasks.
- **Persistent Storage**: All tasks are saved automatically to `tasks.json` so your data remains saved even when closing the app.

## How to Run

1. Open your terminal in the `haleyc-systems` root folder.
2. Run the app using the virtual environment's Streamlit binary:

```bash
./labs/lab-01/todo/.venv/bin/streamlit run labs/lab-01/todo/app.py
```

Your browser will automatically open to `http://localhost:8501`.
