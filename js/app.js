import { loadTasks, saveTasks, saveTheme, loadTheme, saveFilters, loadFilters, exportTasks, importTasks } from './storage.js';
import {
  generateId,
  getTodayISO,
  validateTask,
  sortTasks,
  filterTasks,
  searchTasks,
  deepClone
} from './utils.js';
import {
  applyTheme,
  clearForm,
  fillForm,
  renderEmptyState,
  renderFilters,
  renderStats,
  renderTasks,
  setCurrentDate,
  showFieldErrors,
  showToast
} from './ui.js';

const els = {};
let tasks = [];
let state = {
  filter: 'all',
  sort: 'newest',
  search: '',
  dragId: null
};

function cacheDom() {
  els.currentDate = document.getElementById('currentDate');
  els.themeToggle = document.getElementById('themeToggle');
  els.searchInput = document.getElementById('searchInput');
  els.taskForm = document.getElementById('taskForm');
  els.taskList = document.getElementById('taskList');
  els.statsGrid = document.getElementById('statsGrid');
  els.filterButtons = document.getElementById('filterButtons');
  els.sortSelect = document.getElementById('sortSelect');
  els.toastContainer = document.getElementById('toastContainer');
  els.emptyState = document.getElementById('emptyState');
  els.emptyCreateBtn = document.getElementById('emptyCreateBtn');
  els.exportBtn = document.getElementById('exportBtn');
  els.importInput = document.getElementById('importInput');
  els.resetFormBtn = document.getElementById('resetFormBtn');
}

function hydrate() {
  tasks = loadTasks();
  const savedTheme = loadTheme();
  state = { ...state, ...loadFilters() };
  applyTheme(savedTheme);
  els.themeToggle.setAttribute('aria-pressed', String(savedTheme === 'dark'));
  els.themeToggle.querySelector('.theme-icon').textContent = savedTheme === 'dark' ? '☀' : '☾';
  els.searchInput.value = state.search;
  els.sortSelect.value = state.sort;
}

function persist() {
  saveTasks(tasks);
  saveTheme(document.documentElement.getAttribute('data-theme') || 'light');
  saveFilters({ filter: state.filter, sort: state.sort, search: state.search });
}

function getVisibleTasks() {
  return sortTasks(
    filterTasks(searchTasks(tasks, state.search), state.filter),
    state.sort
  );
}

function render() {
  const visible = getVisibleTasks();
  renderStats(els.statsGrid, tasks);
  renderTasks(els.taskList, visible, handleTaskAction);
  renderEmptyState(els.emptyState, visible.length === 0);
  renderFilters(els.filterButtons, state.filter, setFilter);
  persist();
}

function resetErrors() {
  showFieldErrors({});
}

function setFilter(filter) {
  state.filter = filter;
  render();
}

function openEdit(task) {
  fillForm(els.taskForm, task);
  document.getElementById('taskName').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function createOrUpdateTask(formData) {
  const payload = {
    id: formData.get('taskId') || generateId(),
    name: formData.get('taskName'),
    description: formData.get('taskDescription'),
    priority: formData.get('priority'),
    dueDate: formData.get('dueDate'),
    category: formData.get('category'),
    createdAt: formData.get('taskId') ? tasks.find(t => t.id === formData.get('taskId'))?.createdAt : new Date().toISOString(),
    completed: formData.get('taskId') ? tasks.find(t => t.id === formData.get('taskId'))?.completed || false : false
  };

  const errors = validateTask(payload, tasks);
  if (Object.keys(errors).length) {
    showFieldErrors(errors);
    return false;
  }

  const idx = tasks.findIndex(t => t.id === payload.id);
  if (idx >= 0) {
    tasks[idx] = { ...tasks[idx], ...payload };
    showToast(els.toastContainer, 'Task updated', 'success');
  } else {
    tasks = [payload, ...tasks];
    showToast(els.toastContainer, 'Task added', 'success');
  }

  clearForm(els.taskForm);
  resetErrors();
  render();
  return true;
}

function deleteTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  const task = tasks[idx];
  task._deleting = true;
  render();
  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    showToast(els.toastContainer, 'Task deleted', 'danger');
    render();
  }, 180);
}

function duplicateTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const copy = deepClone(task);
  copy.id = generateId();
  copy.name = `${copy.name} Copy`;
  copy.createdAt = new Date().toISOString();
  copy.completed = false;
  tasks = [copy, ...tasks];
  showToast(els.toastContainer, 'Task duplicated', 'success');
  render();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  showToast(els.toastContainer, task.completed ? 'Task completed' : 'Completion undone', 'success');
  render();
}

function moveTask(activeId, targetId) {
  const from = tasks.findIndex(t => t.id === activeId);
  const to = tasks.findIndex(t => t.id === targetId);
  if (from < 0 || to < 0 || from === to) return;
  const [item] = tasks.splice(from, 1);
  tasks.splice(to, 0, item);
  render();
}

function handleTaskAction(action, id, event) {
  if (action === 'dragstart') {
    state.dragId = id;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
    event.currentTarget.classList.add('dragging');
  }

  if (action === 'dragend') {
    event.currentTarget.classList.remove('dragging');
    state.dragId = null;
  }

  if (action === 'dragover') {
    event.preventDefault();
  }

  if (action === 'drop') {
    event.preventDefault();
    const sourceId = state.dragId || event.dataTransfer.getData('text/plain');
    moveTask(sourceId, id);
  }

  if (action === 'cardKeydown' && event.key === 'Delete') {
    deleteTask(id);
  }

  if (action === 'toggle') toggleTask(id);
  if (action === 'edit') openEdit(tasks.find(t => t.id === id));
  if (action === 'delete') deleteTask(id);
  if (action === 'duplicate') duplicateTask(id);
}

function bindEvents() {
  els.taskForm.addEventListener('submit', e => {
    e.preventDefault();
    createOrUpdateTask(new FormData(els.taskForm));
  });

  els.resetFormBtn.addEventListener('click', () => {
    clearForm(els.taskForm);
    resetErrors();
  });

  els.searchInput.addEventListener('input', e => {
    state.search = e.target.value;
    render();
  });

  els.sortSelect.addEventListener('change', e => {
    state.sort = e.target.value;
    render();
  });

  els.themeToggle.addEventListener('click', () => {
    const next = (document.documentElement.getAttribute('data-theme') || 'light') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    els.themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
    els.themeToggle.querySelector('.theme-icon').textContent = next === 'dark' ? '☀' : '☾';
    saveTheme(next);
    showToast(els.toastContainer, 'Theme changed', 'info');
  });

  els.emptyCreateBtn.addEventListener('click', () => document.getElementById('taskName').focus());

  els.exportBtn.addEventListener('click', () => {
    const blob = new Blob([exportTasks(tasks)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  els.importInput.addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    try {
      const imported = importTasks(text);
      tasks = imported.map(task => ({
        id: task.id || generateId(),
        name: task.name || 'Untitled Task',
        description: task.description || '',
        priority: task.priority || 'Medium',
        dueDate: task.dueDate || getTodayISO(),
        category: task.category || 'Other',
        createdAt: task.createdAt || new Date().toISOString(),
        completed: Boolean(task.completed)
      }));
      showToast(els.toastContainer, 'Tasks imported', 'success');
      render();
    } catch {
      showToast(els.toastContainer, 'Invalid JSON file', 'danger');
    } finally {
      e.target.value = '';
    }
  });

  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.key.toLowerCase() === 'enter') {
      e.preventDefault();
      createOrUpdateTask(new FormData(els.taskForm));
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      els.searchInput.focus();
    }

    if (e.key === 'Escape') {
      clearForm(els.taskForm);
      resetErrors();
    }

    if (e.key === 'Delete' && document.activeElement?.closest('.task-card')) {
      const id = document.activeElement.closest('.task-card').dataset.id;
      deleteTask(id);
    }
  });
}

function init() {
  cacheDom();
  setCurrentDate(els.currentDate);
  hydrate();
  bindEvents();

  if (!tasks.length) {
    tasks = [];
  }

  render();
  document.getElementById('dueDate').min = getTodayISO();
}

init();