import json
import os
from datetime import datetime
import streamlit as st

# Configure the browser tab title and layout
st.set_page_config(
    page_title="My To-Do List",
    page_icon="📝",
    layout="centered"
)

# Define the path to our JSON database file
DATA_FILE = os.path.join(os.path.dirname(__file__), "tasks.json")


def load_tasks():
    """Load tasks from the JSON database file.
    
    If the file does not exist yet or is empty, return an empty list.
    """
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def save_tasks(tasks):
    """Save the list of tasks to the JSON database file."""
    with open(DATA_FILE, "w", encoding="utf-8") as file:
        json.dump(tasks, file, indent=2)


# Load current tasks from the JSON file
tasks = load_tasks()

# --- Header Section ---
st.title("📝 Simple To-Do List")
st.caption("A clean, persistent to-do app built with Streamlit and JSON.")

# --- Task Statistics ---
total_tasks = len(tasks)
completed_tasks = sum(1 for t in tasks if t.get("completed", False))

if total_tasks > 0:
    col1, col2 = st.columns(2)
    col1.metric("Total Tasks", total_tasks)
    col2.metric("Completed", f"{completed_tasks} of {total_tasks}")
    st.progress(completed_tasks / total_tasks)
    st.divider()

# --- Add New Task Section ---
with st.form("add_task_form", clear_on_submit=True):
    new_task_title = st.text_input(
        "Add a new task:",
        placeholder="e.g., Read Chapter 2 of Systems Analysis..."
    )
    submitted = st.form_submit_button("➕ Add Task", use_container_width=True)

    if submitted:
        cleaned_title = new_task_title.strip()
        if cleaned_title:
            # Create a new task object
            new_task = {
                "id": int(datetime.now().timestamp() * 1000),  # Unique timestamp ID
                "title": cleaned_title,
                "completed": False,
                "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
            }
            tasks.append(new_task)
            save_tasks(tasks)
            st.success(f"Added: \"{cleaned_title}\"")
            st.rerun()
        else:
            st.warning("Please enter some text before adding a task.")

# --- Filter / Display Section ---
if not tasks:
    st.info("💡 Your to-do list is empty. Add a task above to get started!")
else:
    st.write("### Your Tasks")
    
    # Allow filtering between All, Active, and Completed
    filter_option = st.radio(
        "Filter tasks:",
        options=["All", "Active", "Completed"],
        horizontal=True,
        label_visibility="collapsed"
    )

    filtered_tasks = tasks
    if filter_option == "Active":
        filtered_tasks = [t for t in tasks if not t.get("completed", False)]
    elif filter_option == "Completed":
        filtered_tasks = [t for t in tasks if t.get("completed", False)]

    if not filtered_tasks:
        st.write(f"_No {filter_option.lower()} tasks found._")
    else:
        for task in filtered_tasks:
            col_check, col_title, col_del = st.columns([0.1, 0.75, 0.15])
            
            # Checkbox to toggle completed status
            is_checked = col_check.checkbox(
                "",
                value=task.get("completed", False),
                key=f"check_{task['id']}",
                label_visibility="collapsed"
            )

            # If the user toggled the checkbox, update and save
            if is_checked != task.get("completed", False):
                task["completed"] = is_checked
                save_tasks(tasks)
                st.rerun()

            # Task title (strike through if completed)
            if task.get("completed", False):
                col_title.markdown(f"~~{task['title']}~~")
            else:
                col_title.markdown(f"**{task['title']}**")

            # Delete button
            if col_del.button("🗑️", key=f"del_{task['id']}", help="Delete this task"):
                tasks = [t for t in tasks if t["id"] != task["id"]]
                save_tasks(tasks)
                st.rerun()
