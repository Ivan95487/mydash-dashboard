import { getWidget } from './registry.js';

const CONFIG_KEY = 'mydash-config';

const THEMES = [
  { id: 'light', label: 'Светлая' },
  { id: 'dark', label: 'Тёмная' },
  { id: 'gold', label: 'Золотая' },
  { id: 'birch', label: 'Берёзовая' },
];
const DEFAULT_THEME = 'light';

let currentConfig = null;

function normalizeTheme(theme) {
  return THEMES.some((t) => t.id === theme) ? theme : DEFAULT_THEME;
}

async function loadDefaultConfig() {
  const response = await fetch('data/default-config.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadConfig() {
  const defaults = await loadDefaultConfig();

  let saved = null;
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    saved = raw ? JSON.parse(raw) : null;
  } catch {
    saved = null;
  }

  if (!saved) return defaults;

  const registeredIds = new Set((defaults.widgets ?? []).filter((id) => typeof id === 'string'));
  const savedWidgets = Array.isArray(saved.widgets) ? saved.widgets : [];
  const validSavedWidgets = [...new Set(savedWidgets)].filter((id) => registeredIds.has(id));
  const missing = (defaults.widgets ?? []).filter((id) => !validSavedWidgets.includes(id));
  const savedSettings = saved.settings && typeof saved.settings === 'object' && !Array.isArray(saved.settings)
    ? saved.settings
    : {};

  return {
    ...defaults,
    ...saved,
    widgets: [...validSavedWidgets, ...missing],
    settings: { ...defaults.settings, ...savedSettings },
  };
}

function saveConfig(config) {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    /* хранилище недоступно */
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  for (const t of THEMES) {
    root.classList.remove(`theme-${t.id}`);
  }
  root.classList.add(`theme-${normalizeTheme(theme)}`);
}

function renderWidgetGrid(widgetIds, config) {
  const grid = document.getElementById('widget-grid');
  grid.innerHTML = '';

  for (const id of widgetIds) {
    const widget = getWidget(id);
    if (!widget) continue;

    const card = document.createElement('article');
    card.className = 'widget-card';
    card.dataset.widgetId = id;

    const title = document.createElement('h2');
    title.className = 'widget-title widget-handle';
    title.textContent = widget.title;
    title.title = 'Перетащите, чтобы изменить порядок';

    const body = document.createElement('div');
    body.className = 'widget-body';

    card.appendChild(title);
    card.appendChild(body);
    grid.appendChild(card);

    try {
      widget.init(config);
      widget.render(body);
    } catch (err) {
      console.error(`Виджет "${id}" не загрузился:`, err);
      body.textContent = 'Ошибка виджета';
    }
  }
}

function initDragAndDrop(config) {
  const grid = document.getElementById('widget-grid');
  let dragged = null;

  grid.addEventListener('mousedown', (event) => {
    const handle = event.target.closest('.widget-handle');
    if (!handle) return;
    const card = handle.closest('.widget-card');
    if (card) card.draggable = true;
  });

  grid.addEventListener('mouseup', () => {
    for (const card of grid.querySelectorAll('.widget-card[draggable="true"]')) {
      card.draggable = false;
    }
  });

  grid.addEventListener('dragstart', (event) => {
    const card = event.target.closest('.widget-card');
    if (!card || !card.draggable) return;
    dragged = card;
    card.classList.add('widget-card--dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', card.dataset.widgetId);
  });

  grid.addEventListener('dragover', (event) => {
    if (!dragged) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';

    const target = event.target.closest('.widget-card');
    if (!target || target === dragged) return;

    const cards = [...grid.querySelectorAll('.widget-card')];
    const draggedIndex = cards.indexOf(dragged);
    const targetIndex = cards.indexOf(target);

    if (draggedIndex < targetIndex) {
      target.after(dragged);
    } else {
      target.before(dragged);
    }
  });

  grid.addEventListener('drop', (event) => {
    if (dragged) event.preventDefault();
  });

  grid.addEventListener('dragend', () => {
    if (!dragged) return;
    dragged.classList.remove('widget-card--dragging');
    dragged.draggable = false;
    dragged = null;

    const orderedIds = [...grid.querySelectorAll('.widget-card')].map(
      (card) => card.dataset.widgetId,
    );
    const rest = config.widgets.filter((id) => !orderedIds.includes(id));
    config.widgets = [...orderedIds, ...rest];
    saveConfig(config);
  });
}

function initThemeSelect(config) {
  const select = document.getElementById('theme-select');

  for (const theme of THEMES) {
    const option = document.createElement('option');
    option.value = theme.id;
    option.textContent = theme.label;
    select.appendChild(option);
  }

  select.value = normalizeTheme(config.settings?.theme);

  select.addEventListener('change', () => {
    const next = normalizeTheme(select.value);
    config.settings = config.settings ?? {};
    config.settings.theme = next;
    saveConfig(config);
    applyTheme(next);
  });
}

function showError(message) {
  const grid = document.getElementById('widget-grid');
  grid.innerHTML = '';
  const el = document.createElement('p');
  el.className = 'error-message';
  el.textContent = message;
  grid.appendChild(el);
}

async function main() {
  try {
    currentConfig = await loadConfig();
    applyTheme(currentConfig.settings?.theme);
    renderWidgetGrid(currentConfig.widgets, currentConfig);
    initThemeSelect(currentConfig);
    initDragAndDrop(currentConfig);
  } catch (err) {
    console.error(err);
    showError('Не удалось загрузить конфиг. Проверьте data/default-config.json');
  }
}

main();