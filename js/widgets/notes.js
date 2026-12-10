import * as storage from '../storage.js';

const NOTE_KEY = 'notes';

let savedText = '';

export default {
  id: 'notes',
  title: 'Заметки',

  init() {
    const saved = storage.get(NOTE_KEY, '');
    savedText = typeof saved === 'string' ? saved : '';
  },

  render(container) {
    const textarea = document.createElement('textarea');
    textarea.className = 'notes-textarea';
    textarea.placeholder = 'Ваши заметки…';
    textarea.value = savedText;

    let debounceTimer;
    const save = () => storage.set(NOTE_KEY, textarea.value);

    textarea.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(save, 300);
    });
    textarea.addEventListener('blur', () => {
      clearTimeout(debounceTimer);
      save();
    });

    container.appendChild(textarea);
  },
};