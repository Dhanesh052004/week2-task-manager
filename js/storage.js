import { STORAGE_KEYS } from './utils.js';

export function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

export function loadTasks() {
  const data = localStorage.getItem(STORAGE_KEYS.tasks);
  try {
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function clearTasks() {
  localStorage.removeItem(STORAGE_KEYS.tasks);
}

export function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

export function loadTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme) || 'light';
}

export function saveFilters(filters) {
  localStorage.setItem(STORAGE_KEYS.filters, JSON.stringify(filters));
}

export function loadFilters() {
  const data = localStorage.getItem(STORAGE_KEYS.filters);
  try {
    return data ? JSON.parse(data) : { filter: 'all', sort: 'newest', search: '' };
  } catch {
    return { filter: 'all', sort: 'newest', search: '' };
  }
}

export function exportTasks(tasks) {
  return JSON.stringify({ exportedAt: new Date().toISOString(), tasks }, null, 2);
}

export function importTasks(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.tasks)) return parsed.tasks;
  throw new Error('Invalid task file format.');
}