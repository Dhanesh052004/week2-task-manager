# Week 2 - Interactive Task Manager

A modern, production-quality, responsive task manager built with HTML5, CSS3, and Vanilla JavaScript.

## Project Overview

This project is a fully functional task management dashboard with task creation, editing, deletion, duplication, completion tracking, search, filtering, sorting, drag-and-drop reordering, dark/light theme support, and localStorage persistence.

The UI uses a glassmorphism design with smooth transitions, accessible controls, and a mobile-first responsive layout.

## Features

- Dashboard header with logo, current date, search, and theme toggle.
- Task form with validation and custom error messages.
- Task cards with checkbox, metadata, and action buttons.
- Add, edit, delete, duplicate, complete, and undo complete tasks.
- Instant search across name, description, category, and priority.
- Filter buttons for active, completed, priority-based, today, and overdue tasks.
- Sorting by newest, oldest, priority, alphabetical, and due date.
- Live statistics cards with automatic updates.
- Theme persistence using localStorage.
- Export and import tasks as JSON.
- Drag-and-drop task reordering.
- Keyboard shortcuts for improved productivity.
- Accessible semantic structure with ARIA labels and focus states.
- Smooth animations, hover effects, ripple buttons, and toast notifications.

## Folder Structure

```text
week2-task-manager/
│── index.html
│── css/
│   ├── style.css
│   └── theme.css
│── js/
│   ├── app.js
│   ├── storage.js
│   ├── ui.js
│   └── utils.js
│── assets/
│   ├── icons/
│   └── images/
│── README.md
└── .gitignore
```

## Screenshots Placeholder

Add your screenshots here once the project is running:

- Dashboard view
- Empty state view
- Dark mode view
- Mobile responsive view

## Installation

1. Download or clone the project.
2. Open the folder in VS Code.
3. Use a live server extension or open `index.html` in your browser.

## How to Run

- Open `index.html` directly in a browser.
- Or use Live Server in VS Code for the best development experience.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- localStorage
- HTML5 Drag and Drop API

## JavaScript Concepts Covered

### DOM Manipulation
- Rendering task cards dynamically.
- Updating filters, statistics, and toast messages.
- Reading and writing form values.

### Events
- Form submit handling.
- Button click events.
- Keyboard shortcuts.
- Input search listeners.
- Drag and drop events.

### localStorage
- Persisting tasks.
- Saving theme preference.
- Storing filters and sort state.

### Arrays
- Adding, removing, filtering, sorting, and duplicating tasks.

### Objects
- Task data model with properties such as name, priority, due date, category, and status.

### Functions
- Modular utility functions for validation, formatting, searching, filtering, and sorting.

### Responsive Design
- Mobile-first layout.
- CSS Grid and Flexbox.
- Media queries for tablet and desktop.

## Future Improvements

- Recurring task support.
- Subtasks and nested checklists.
- Due date reminders and notifications.
- Calendar integration.
- Tag-based filtering.
- Cloud sync or API integration.
- User authentication.

## Author

**Harsh Pratap Singh**

## License

This project is licensed for educational and personal use."# week2-task-manager" 
