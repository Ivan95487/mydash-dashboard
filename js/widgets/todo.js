import * as storage from '../storage.js';

const TODOS_KEY = 'todos';

let todos = [];

function save() {
  storage.set(TODOS_KEY, todos);
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export default {
  id: 'todo',
  title: 'Список дел',

  init() {
    const saved = storage.get(TODOS_KEY, []);
    todos = Array.isArray(saved)
      ? saved.filter((item) => item && typeof item.id === 'string' && typeof item.text === 'string')
        .map((item) => ({ id: item.id, text: item.text.slice(0, 200), done: item.done === true }))
      : [];
  },

  render(container) {
    const form = document.createElement('div');
    form.className = 'todo-form';

    const input = document.createElement('input');
    input.className = 'todo-input';
    input.type = 'text';
    input.placeholder = 'Новая задача…';
    input.maxLength = 200;

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.textContent = 'Добавить';

    form.appendChild(input);
    form.appendChild(addButton);

    const list = document.createElement('ul');
    list.className = 'todo-list';

    const counter = document.createElement('p');
    counter.className = 'todo-counter';

    function renderList() {
      list.innerHTML = '';

      for (const todo of todos) {
        const item = document.createElement('li');
        item.className = 'todo-item';
        if (todo.done) item.classList.add('todo-item--done');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.done;
        checkbox.addEventListener('change', () => {
          todo.done = checkbox.checked;
          save();
          renderList();
        });

        const text = document.createElement('span');
        text.className = 'todo-text';
        text.textContent = todo.text;

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'todo-delete';
        remove.textContent = '✕';
        remove.setAttribute('aria-label', 'Удалить задачу');
        remove.addEventListener('click', () => {
          todos = todos.filter((t) => t.id !== todo.id);
          save();
          renderList();
        });

        item.appendChild(checkbox);
        item.appendChild(text);
        item.appendChild(remove);
        list.appendChild(item);
      }

      const doneCount = todos.filter((t) => t.done).length;
      counter.textContent = todos.length
        ? `Выполнено: ${doneCount} из ${todos.length}`
        : 'Задач пока нет';
    }

    function addTodo() {
      const value = input.value.trim();
      if (!value) return;
      todos.push({ id: createId(), text: value, done: false });
      save();
      input.value = '';
      renderList();
      input.focus();
    }

    addButton.addEventListener('click', addTodo);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') addTodo();
    });

    container.appendChild(form);
    container.appendChild(list);
    container.appendChild(counter);
    renderList();
  },
};