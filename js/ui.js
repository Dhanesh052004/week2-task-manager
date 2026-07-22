import { FILTERS, escapeHTML, formatDate, formatDateTime } from './utils.js';

export function setCurrentDate(el) {
  const date = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date());
  el.textContent = date;
}

export function renderFilters(container, activeFilter, onFilterClick) {
  container.innerHTML = FILTERS.map(filter => `
    <button
      type="button"
      class="chip ${filter.key === activeFilter ? 'is-active' : ''}"
      data-filter="${filter.key}"
      aria-pressed="${filter.key === activeFilter}"
    >${filter.label}</button>
  `).join('');

  container.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => onFilterClick(btn.dataset.filter));
  });
}

export function renderStats(container, tasks) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const high = tasks.filter(t => t.priority === 'High').length;
  const overdue = tasks.filter(t => !t.completed && t.dueDate && t.dueDate < new Date().toISOString().split('T')[0]).length;
  const percentage = total ? Math.round((completed / total) * 100) : 0;

  const stats = [
    ['Total Tasks', total],
    ['Completed Tasks', completed],
    ['Pending Tasks', pending],
    ['High Priority Tasks', high],
    ['Overdue Tasks', overdue],
    ['Completion Percentage', `${percentage}%`]
  ];

  container.innerHTML = stats.map(([label, value]) => `
    <div class="stat-card">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join('');
}

function taskCardTemplate(task) {
  return `
    <article
      class="task-card glass ${task.completed ? 'completed' : ''}"
      draggable="true"
      data-id="${task.id}"
      tabindex="0"
      aria-label="Task ${escapeHTML(task.name)}"
    >
      <div class="task-card__header">
        <label class="checkbox" aria-label="Complete task ${escapeHTML(task.name)}">
          <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} />
          <span class="checkbox__box" aria-hidden="true"></span>
        </label>

        <div class="task-card__meta">
          <span class="badge badge--priority" data-value="${task.priority}">${task.priority}</span>
          <span class="badge badge--category">${escapeHTML(task.category)}</span>
        </div>
      </div>

      <div class="task-card__body">
        <h3 class="task-title">${escapeHTML(task.name)}</h3>
        <p class="task-description">${escapeHTML(task.description || 'No description provided.')}</p>

        <ul class="task-details">
          <li><strong>Due:</strong> <span class="task-due">${formatDate(task.dueDate)}</span></li>
          <li><strong>Created:</strong> <span class="task-created">${formatDateTime(task.createdAt)}</span></li>
          <li><strong>Status:</strong> <span class="task-status">${task.completed ? 'Completed' : 'Active'}</span></li>
        </ul>
      </div>

      <div class="task-card__actions">
        <button class="btn btn--tiny btn--secondary edit-btn ripple" type="button">Edit</button>
        <button class="btn btn--tiny btn--danger delete-btn ripple" type="button">Delete</button>
        <button class="btn btn--tiny btn--secondary duplicate-btn ripple" type="button">Duplicate</button>
      </div>
    </article>
  `;
}

export function renderTasks(container, tasks, onAction) {
  container.innerHTML = tasks.map(taskCardTemplate).join('');

  container.querySelectorAll('.task-card').forEach(card => {
    const id = card.dataset.id;

    card.addEventListener('dragstart', e => onAction('dragstart', id, e));
    card.addEventListener('dragend', e => onAction('dragend', id, e));
    card.addEventListener('dragover', e => onAction('dragover', id, e));
    card.addEventListener('drop', e => onAction('drop', id, e));
    card.addEventListener('keydown', e => onAction('cardKeydown', id, e));

    card.querySelector('.task-checkbox').addEventListener('change', () => onAction('toggle', id));
    card.querySelector('.edit-btn').addEventListener('click', () => onAction('edit', id));
    card.querySelector('.delete-btn').addEventListener('click', () => onAction('delete', id));
    card.querySelector('.duplicate-btn').addEventListener('click', () => onAction('duplicate', id));
  });
}

export function renderEmptyState(emptyState, shouldShow) {
  emptyState.classList.toggle('hidden', !shouldShow);
  emptyState.setAttribute('aria-hidden', String(!shouldShow));
}

export function showToast(container, message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<strong>${escapeHTML(message)}</strong><br><small>${type}</small>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

export function fillForm(form, task) {
  form.taskId.value = task.id;
  form.taskName.value = task.name;
  form.taskDescription.value = task.description || '';
  form.priority.value = task.priority;
  form.dueDate.value = task.dueDate;
  form.category.value = task.category;
}

export function clearForm(form) {
  form.reset();
  form.taskId.value = '';
}

export function showFieldErrors(errors) {
  const map = {
    name: 'taskNameError',
    priority: 'priorityError',
    category: 'categoryError',
    dueDate: 'dueDateError'
  };

  Object.values(map).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });

  Object.entries(errors).forEach(([key, message]) => {
    const el = document.getElementById(map[key]);
    if (el) el.textContent = message;
  });
}