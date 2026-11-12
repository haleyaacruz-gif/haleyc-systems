"""
Student Weekly Planner App
Built with Streamlit and Python.

This app helps students manage course assignments, track due dates,
set priorities, and mark items complete. All data persists in assignments.json.
Features:
- Weekly grouping ('This Week', 'Next Week', 'Later') and Flat List views
- Automatic consistent course color-coding
- Progress metrics, filtering, and priority tracking
"""

import hashlib
import json
import os
from datetime import date, datetime, timedelta
import streamlit as st

# ---------------------------------------------------------
# Page Configuration
# ---------------------------------------------------------
st.set_page_config(
    page_title="Student Weekly Planner",
    page_icon="📅",
    layout="wide"
)

# Define the absolute path to our JSON storage file so it is always
# located next to this app.py file, regardless of where the command is run.
DATA_FILE = os.path.join(os.path.dirname(__file__), "assignments.json")


# ---------------------------------------------------------
# Course Color Palette & Consistent Color-Coding
# ---------------------------------------------------------
# Curated accessible color palette (background, text, border, and emoji dot)
COURSE_PALETTE = [
    {"bg": "#DBEAFE", "text": "#1E40AF", "border": "#93C5FD", "dot": "🔵"},  # Blue
    {"bg": "#D1FAE5", "text": "#065F46", "border": "#6EE7B7", "dot": "🟢"},  # Emerald
    {"bg": "#EDE9FE", "text": "#5B21B6", "border": "#C4B5FD", "dot": "🟣"},  # Purple
    {"bg": "#FEF3C7", "text": "#92400E", "border": "#FCD34D", "dot": "🟡"},  # Amber
    {"bg": "#FFE4E6", "text": "#9F1239", "border": "#FDA4AF", "dot": "🔴"},  # Rose
    {"bg": "#CFFAFE", "text": "#155E75", "border": "#67E8F9", "dot": "🔷"},  # Cyan
    {"bg": "#FCE7F3", "text": "#831843", "border": "#F472B6", "dot": "🌸"},  # Pink
    {"bg": "#E0E7FF", "text": "#3730A3", "border": "#A5B4FC", "dot": "📘"},  # Indigo
]


def get_course_style(course_name):
    """Return a consistent color badge style dictionary for any given course name.
    
    Uses deterministic MD5 hashing so a course always gets the exact same color
    across browser sessions and app restarts.
    """
    clean_name = course_name.strip().lower() if course_name else "general"
    hash_val = int(hashlib.md5(clean_name.encode("utf-8")).hexdigest(), 16)
    return COURSE_PALETTE[hash_val % len(COURSE_PALETTE)]


# ---------------------------------------------------------
# Data Persistence Functions (JSON Helper Functions)
# ---------------------------------------------------------
def load_assignments():
    """Load assignments from the JSON file.
    
    If the file does not exist or has invalid JSON, return an empty list.
    """
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def save_assignments(assignments):
    """Save the list of assignments to the JSON file with clean indentation."""
    with open(DATA_FILE, "w", encoding="utf-8") as file:
        json.dump(assignments, file, indent=2)


def get_days_remaining_label(due_date_str):
    """Calculate and return a friendly string showing days until due."""
    try:
        due_date = datetime.strptime(due_date_str, "%Y-%m-%d").date()
        today = date.today()
        delta = (due_date - today).days

        if delta < 0:
            return f"⚠️ Overdue by {abs(delta)} day{'s' if abs(delta) > 1 else ''}"
        elif delta == 0:
            return "⏰ Due today!"
        elif delta == 1:
            return "⏳ Due tomorrow"
        else:
            return f"🗓️ In {delta} days"
    except (ValueError, TypeError):
        return ""


def get_week_group(due_date_str):
    """Categorize an assignment into 'This Week', 'Next Week', or 'Later'.
    
    - 'This Week': Any assignment due on or before Sunday of the current week (including past due).
    - 'Next Week': Any assignment due Monday through Sunday of the following week.
    - 'Later': Any assignment due further out than next Sunday.
    """
    try:
        due_date = datetime.strptime(due_date_str, "%Y-%m-%d").date()
        today = date.today()

        # Sunday of the current week (Monday is 0, Sunday is 6)
        end_of_this_week = today + timedelta(days=(6 - today.weekday()))
        # Sunday of next week
        end_of_next_week = end_of_this_week + timedelta(days=7)

        if due_date <= end_of_this_week:
            return "This Week"
        elif due_date <= end_of_next_week:
            return "Next Week"
        else:
            return "Later"
    except (ValueError, TypeError):
        return "Later"


# ---------------------------------------------------------
# Load Data & Main Application Layout
# ---------------------------------------------------------
assignments = load_assignments()

st.title("📅 Student Weekly Planner")
st.caption(
    "Stay organized! Track your course assignments, due dates, priorities, and course colors. "
    "All changes are automatically saved to your local JSON database."
)

st.divider()

# ---------------------------------------------------------
# Metrics & Overview Cards
# ---------------------------------------------------------
total_count = len(assignments)
completed_count = sum(1 for a in assignments if a.get("completed", False))
pending_count = total_count - completed_count

metric_col1, metric_col2, metric_col3, metric_col4 = st.columns(4)
metric_col1.metric("Total Assignments", total_count)
metric_col2.metric("Pending", pending_count)
metric_col3.metric("Completed", completed_count)

if total_count > 0:
    completion_rate = completed_count / total_count
    metric_col4.metric("Completion Rate", f"{int(completion_rate * 100)}%")
    st.progress(completion_rate)
else:
    metric_col4.metric("Completion Rate", "0%")
    st.progress(0.0)

st.write("")

# ---------------------------------------------------------
# Collect Unique Courses (for dropdowns and legend)
# ---------------------------------------------------------
existing_courses = sorted(list({a.get("course", "").strip() for a in assignments if a.get("course")}))

# ---------------------------------------------------------
# Sidebar: Add New Assignment Form & Course Legend
# ---------------------------------------------------------
with st.sidebar:
    st.header("➕ Add New Assignment")
    st.caption("Enter the details of your upcoming assignment or project.")

    with st.form("new_assignment_form", clear_on_submit=True):
        assignment_title = st.text_input(
            "Assignment Title*",
            placeholder="e.g., Draft Sprint 1 User Stories"
        )
        course_name = st.text_input(
            "Course Name*",
            placeholder="e.g., ISYS 342 - Systems Analysis"
        )
        due_date = st.date_input(
            "Due Date*",
            value=date.today()
        )
        priority = st.selectbox(
            "Priority*",
            options=["High", "Medium", "Low"],
            index=1
        )

        submitted = st.form_submit_button("Save Assignment", use_container_width=True)

        if submitted:
            clean_title = assignment_title.strip()
            clean_course = course_name.strip()

            if not clean_title or not clean_course:
                st.error("Please provide both an Assignment Title and a Course Name.")
            else:
                new_item = {
                    "id": int(datetime.now().timestamp() * 1000),
                    "title": clean_title,
                    "course": clean_course,
                    "due_date": due_date.strftime("%Y-%m-%d"),
                    "priority": priority,
                    "completed": False,
                    "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
                }
                assignments.append(new_item)
                save_assignments(assignments)
                st.success(f"Added assignment: '{clean_title}'")
                st.rerun()

    # Visual Course Color Legend
    if existing_courses:
        st.markdown("---")
        st.subheader("🎨 Course Colors")
        st.caption("Each course has an assigned color:")
        for c in existing_courses:
            style = get_course_style(c)
            badge_html = (
                f'<div style="margin-bottom: 6px;">'
                f'<span style="background-color: {style["bg"]}; color: {style["text"]}; '
                f'border: 1px solid {style["border"]}; padding: 3px 10px; border-radius: 12px; '
                f'font-size: 0.82rem; font-weight: 600; display: inline-block;">'
                f'{style["dot"]} {c}</span></div>'
            )
            st.markdown(badge_html, unsafe_allow_html=True)

    st.markdown("---")
    st.markdown("💡 **Tip**: Regularly mark finished assignments complete to keep your week on track!")


# ---------------------------------------------------------
# Card Rendering Function
# ---------------------------------------------------------
priority_badges = {
    "High": "🔴 **High**",
    "Medium": "🟡 **Medium**",
    "Low": "🟢 **Low**"
}


def render_assignment_card(item):
    """Render a single assignment card row with color badge, complete toggle, details, and delete."""
    item_id = item["id"]
    is_done = item.get("completed", False)
    due_badge = get_days_remaining_label(item.get("due_date", ""))
    priority_display = priority_badges.get(item.get("priority", "Low"), item.get("priority", "Low"))
    course_name = item.get("course", "General")
    course_style = get_course_style(course_name)

    with st.container(border=True):
        col_check, col_details, col_meta, col_del = st.columns([0.08, 0.52, 0.30, 0.10])

        # Checkbox to toggle status
        checked = col_check.checkbox(
            "Mark complete",
            value=is_done,
            key=f"check_{item_id}",
            label_visibility="collapsed"
        )

        if checked != is_done:
            item["completed"] = checked
            save_assignments(assignments)
            st.rerun()

        # Title and Color-Coded Course Badge
        with col_details:
            if is_done:
                st.markdown(f"~~**{item['title']}**~~")
            else:
                st.markdown(f"**{item['title']}**")

            # Color-coded course pill badge
            course_badge_html = (
                f'<span style="background-color: {course_style["bg"]}; '
                f'color: {course_style["text"]}; '
                f'border: 1px solid {course_style["border"]}; '
                f'padding: 2px 8px; border-radius: 10px; font-size: 0.80rem; '
                f'font-weight: 600; display: inline-block; margin-top: 3px;">'
                f'{course_style["dot"]} {course_name}</span>'
            )
            st.markdown(course_badge_html, unsafe_allow_html=True)

        # Due Date, Countdown, and Priority
        with col_meta:
            st.markdown(f"**Due:** {item.get('due_date', 'N/A')} &nbsp;·&nbsp; {priority_display}")
            if due_badge:
                st.caption(due_badge)

        # Delete Button
        with col_del:
            if st.button("🗑️", key=f"del_{item_id}", help="Delete assignment"):
                assignments[:] = [a for a in assignments if a["id"] != item_id]
                save_assignments(assignments)
                st.rerun()


# ---------------------------------------------------------
# Filters, Sorting & View Controls
# ---------------------------------------------------------
st.subheader("📋 Assignment Schedule")

if not assignments:
    st.info("No assignments yet! Use the form in the sidebar on the left to add your first assignment.")
else:
    # Filter and Sort controls
    filter_col1, filter_col2, filter_col3, filter_col4 = st.columns([1.3, 1.4, 1.5, 1.3])

    with filter_col1:
        status_filter = st.radio(
            "Status Filter:",
            options=["All", "Pending", "Completed"],
            horizontal=True
        )

    with filter_col2:
        course_filter = st.selectbox(
            "Filter by Course:",
            options=["All Courses"] + existing_courses
        )

    with filter_col3:
        sort_by = st.selectbox(
            "Sort Within Sections:",
            options=[
                "Due Date (Earliest first)",
                "Priority (High → Low)",
                "Course Name (A-Z)",
                "Recently Added"
            ]
        )

    with filter_col4:
        view_mode = st.radio(
            "Layout View:",
            options=["📅 Weekly Groups", "📜 Flat List"],
            horizontal=True
        )

    # 1. Filter by Status
    filtered = assignments
    if status_filter == "Pending":
        filtered = [a for a in filtered if not a.get("completed", False)]
    elif status_filter == "Completed":
        filtered = [a for a in filtered if a.get("completed", False)]

    # 2. Filter by Course
    if course_filter != "All Courses":
        filtered = [a for a in filtered if a.get("course") == course_filter]

    # 3. Sort assignments
    priority_order = {"High": 1, "Medium": 2, "Low": 3}
    if sort_by == "Due Date (Earliest first)":
        filtered = sorted(filtered, key=lambda a: a.get("due_date", ""))
    elif sort_by == "Priority (High → Low)":
        filtered = sorted(filtered, key=lambda a: priority_order.get(a.get("priority", "Low"), 4))
    elif sort_by == "Course Name (A-Z)":
        filtered = sorted(filtered, key=lambda a: a.get("course", "").lower())
    elif sort_by == "Recently Added":
        filtered = sorted(filtered, key=lambda a: a.get("id", 0), reverse=True)

    # ---------------------------------------------------------
    # Display Assignments (Weekly Grouping vs. Flat List)
    # ---------------------------------------------------------
    if not filtered:
        st.write(f"_No assignments found matching the selected filters._")
    elif view_mode == "📜 Flat List":
        for item in filtered:
            render_assignment_card(item)
    else:
        # Group filtered items into This Week, Next Week, and Later
        this_week_items = [a for a in filtered if get_week_group(a.get("due_date", "")) == "This Week"]
        next_week_items = [a for a in filtered if get_week_group(a.get("due_date", "")) == "Next Week"]
        later_items = [a for a in filtered if get_week_group(a.get("due_date", "")) == "Later"]

        # Section 1: This Week
        st.markdown(f"### 📌 This Week &nbsp;`{len(this_week_items)}`")
        if this_week_items:
            for item in this_week_items:
                render_assignment_card(item)
        else:
            st.caption("_No assignments due this week._")

        st.write("")

        # Section 2: Next Week
        st.markdown(f"### 🗓️ Next Week &nbsp;`{len(next_week_items)}`")
        if next_week_items:
            for item in next_week_items:
                render_assignment_card(item)
        else:
            st.caption("_No assignments due next week._")

        st.write("")

        # Section 3: Later
        st.markdown(f"### ⏳ Later &nbsp;`{len(later_items)}`")
        if later_items:
            for item in later_items:
                render_assignment_card(item)
        else:
            st.caption("_No upcoming assignments beyond next week._")
