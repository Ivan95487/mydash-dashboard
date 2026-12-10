const QUOTE_URL = 'https://dummyjson.com/quotes/random';

async function fetchQuote() {
  const response = await fetch(QUOTE_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  if (typeof data.quote !== 'string' || typeof data.author !== 'string') {
    throw new Error('Unexpected response');
  }

  return { text: data.quote, author: data.author };
}

export default {
  id: 'quotes',
  title: 'Цитаты',

  init() {},

  render(container) {
    let requestId = 0;

    const textEl = document.createElement('blockquote');
    textEl.className = 'quotes-text';

    const authorEl = document.createElement('div');
    authorEl.className = 'quotes-author';

    const errorEl = document.createElement('p');
    errorEl.className = 'quotes-error';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Новая цитата';

    async function loadQuote() {
      const currentRequest = ++requestId;
      button.disabled = true;
      errorEl.textContent = '';

      if (!textEl.textContent) {
        textEl.textContent = 'Загрузка…';
      }

      try {
        const quote = await fetchQuote();
        if (currentRequest !== requestId) return;
        textEl.textContent = `«${quote.text}»`;
        authorEl.textContent = `— ${quote.author}`;
      } catch {
        if (currentRequest !== requestId) return;
        if (textEl.textContent === 'Загрузка…') {
          textEl.textContent = '';
        }
        errorEl.textContent = 'Не удалось загрузить цитату. Проверьте подключение к сети и попробуйте ещё раз.';
      } finally {
        if (currentRequest === requestId) {
          button.disabled = false;
        }
      }
    }

    button.addEventListener('click', loadQuote);

    container.appendChild(textEl);
    container.appendChild(authorEl);
    container.appendChild(errorEl);
    container.appendChild(button);

    loadQuote();
  },
};