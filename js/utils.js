export const STORAGE_KEYS = {
  tasks: 'wtm_tasks',
  theme: 'wtm_theme',
  filters: 'wtm_filters'
};

export const PRIORITY_ORDER = {
  High: 3,
  Medium: 2,
  Low: 1
};

export const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'high', label: 'High Priority' },
  { key: 'medium', label: 'Medium Priority' },
  { key: 'low', label: 'Low Priority' },
  { key: 'today', label: "Today's Tasks" },
  { key: 'overdue', label: 'Overdue' }
];

export function generateId() {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function isOverdue(task) {
  return !task.completed && task.dueDate && task.dueDate < getTodayISO();
}

export function isToday(task) {
  return task.dueDate === getTodayISO();
}

export function validateTask(task, existingTasks = []) {
  const errors = {};

  const name = (task.name || '').trim();
  if (!name) errors.name = 'Task name is required.';
  else if (existingTasks.some(t => t.name.trim().toLowerCase() === name.toLowerCase() && t.id !== task.id)) {
    errors.name = 'A task with this name already exists.';
  }

  if (!task.priority) errors.priority = 'Priority is required.';
  if (!task.category) errors.category = 'Category is required.';
  if (!task.dueDate) errors.dueDate = 'Due date is required.';
  else if (task.dueDate < getTodayISO()) errors.dueDate = 'Due date cannot be before today.';

  return errors;
}

export function sortTasks(tasks, mode) {
  const list = [...tasks];

  switch (mode) {
    case 'oldest':
      return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case 'priority':
      return list.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);
    case 'alphabetical':
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case 'dueDate':
      return list.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    case 'newest':
    default:
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
}

export function filterTasks(tasks, filterKey) {
  return tasks.filter(task => {
    switch (filterKey) {
      case 'active': return !task.completed;
      case 'completed': return task.completed;
      case 'high': return task.priority === 'High';
      case 'medium': return task.priority === 'Medium';
      case 'low': return task.priority === 'Low';
      case 'today': return isToday(task);
      case 'overdue': return isOverdue(task);
      case 'all':
      default:
        return true;
    }
  });
}

export function searchTasks(tasks, query) {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;

  return tasks.filter(task => {
    const fields = [task.name, task.description, task.category, task.priority].join(' ').toLowerCase();
    return fields.includes(q);
  });
}

export function escapeHTML(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}