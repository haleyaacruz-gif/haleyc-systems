# Student Weekly Planner App

A clean, beginner-friendly weekly planner web application designed for students to manage coursework, track deadlines, assign priorities, and check off completed tasks. Built with **Python** and **Streamlit**, featuring local **JSON-based data persistence**.

---

## 🎯 Features

1. **Add Assignments**:
   - **Title**: What assignment or task needs to be completed (e.g., "Complete Sprint 1 User Stories").
   - **Course Name**: Name and code of the class (e.g., "ISYS 342 - Systems Analysis").
   - **Due Date**: Date picker specifying the deadline.
   - **Priority**: High (🔴), Medium (🟡), or Low (🟢) urgency.
2. **Course Color-Coding & Legend**:
   - Each course is automatically assigned a consistent, distinct color badge (background, border, text, and color dot emoji).
   - Uses deterministic hashing (`hashlib.md5`) so a course keeps the exact same color forever across reloads and app restarts.
   - The sidebar displays a visual **🎨 Course Colors** legend of all active courses.
3. **Mark Assignments as Completed**:
   - One-click checkbox toggles completion status.
   - Completed assignments feature visual strikethrough styling and update the progress bar in real time.
4. **Weekly Grouping & Flat List Views**:
   - **This Week**: Groups assignments due on or before Sunday of the current week (including overdue items).
   - **Next Week**: Groups assignments due during the following calendar week (Monday to Sunday).
   - **Later**: Groups assignments due further out than next week.
   - **View Toggle**: Easily switch between **📅 Weekly Groups** and **📜 Flat List** layouts.
5. **Filter & Sort**:
   - Filter by status (**All**, **Pending**, or **Completed**).
   - Filter by individual **Course Name**.
   - Sort by **Due Date (Earliest first)**, **Priority (High → Low)**, **Course Name (A-Z)**, or **Recently Added**.
6. **Deadline Countdown**:
   - Automatically calculates whether an assignment is due today, due tomorrow, in X days, or overdue.
7. **Delete Assignments**:
   - Remove any assignment with the trash button (🗑️).
8. **Data Persistence**:
   - All assignments are automatically saved to `assignments.json`.
   - Your data remains intact even if you close your browser or restart the Streamlit server.

---

## 📁 File Structure & Explanations

Here is a breakdown of the files in this directory:

| File | Purpose |
| :--- | :--- |
| `app.py` | The main application script containing the Streamlit user interface, event handling, sorting/filtering logic, and JSON storage functions. |
| `assignments.json` | The local JSON database storing all assignments, courses, deadlines, priorities, and completion flags. |
| `requirements.txt` | Lists external Python libraries needed for the app (`streamlit`). |
| `.venv/` | Isolated Python virtual environment containing the Python runtime and installed libraries. |
| `README.md` | This documentation file explaining the system and how to run it. |

---

## 🚀 How to Run the App

### Option A: From the repository root (`haleyc-systems`)

Open your terminal in the repository root and run:

```bash
./labs/lab-01/student-planner/.venv/bin/streamlit run labs/lab-01/student-planner/app.py
```

### Option B: From inside `labs/lab-01/student-planner/`

1. Navigate to the project directory:
   ```bash
   cd labs/lab-01/student-planner
   ```

2. (Optional) Activate the virtual environment:
   ```bash
   source .venv/bin/activate
   ```

3. Launch Streamlit:
   ```bash
   streamlit run app.py
   ```

Your web browser will automatically open to:
```
http://localhost:8501
```

To stop the app at any time, go to your terminal and press `Ctrl + C`.

---

## 💾 How Data Persistence Works

This application uses Python's standard `json` library for data persistence:

1. **Loading Data (`load_assignments`)**: When the app loads or re-runs, it reads `assignments.json` using `json.load()`. If the file doesn't exist yet, it returns an empty list `[]`.
2. **Saving Data (`save_assignments`)**: When you add, complete, or delete an assignment, the app immediately writes the updated list to `assignments.json` using `json.dump(..., indent=2)`.
3. Because the data is saved directly on disk in a text file, any changes survive app restarts and system reboots.
