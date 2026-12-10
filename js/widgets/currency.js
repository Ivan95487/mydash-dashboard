import * as storage from '../storage.js';

const BASE_KEY = 'currency-base';
const API_URL = 'https://api.frankfurter.dev/v1/latest';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CNY', 'JPY', 'CHF', 'TRY'];
const DEFAULT_BASE = 'USD';

let base = DEFAULT_BASE;

async function fetchRates(baseCurrency) {
  const symbols = CURRENCIES.filter((code) => code !== baseCurrency).join(',');
  const url = `${API_URL}?base=${encodeURIComponent(baseCurrency)}&symbols=${symbols}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  if (!data.rates || typeof data.rates !== 'object') {
    throw new Error('Unexpected response');
  }

  return { rates: data.rates, date: data.date };
}

function formatRate(value) {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);
}

export default {
  id: 'currency',
  title: 'Курсы валют',

  init() {
    const saved = storage.get(BASE_KEY, DEFAULT_BASE);
    base = CURRENCIES.includes(saved) ? saved : DEFAULT_BASE;
  },

  render(container) {
    let requestId = 0;

    const controls = document.createElement('div');
    controls.className = 'currency-controls';

    const label = document.createElement('label');
    label.className = 'currency-label';
    label.textContent = '1 ';

    const select = document.createElement('select');
    select.className = 'currency-select';
    for (const code of CURRENCIES) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = code;
      select.appendChild(option);
    }
    select.value = base;
    label.appendChild(select);

    const refreshButton = document.createElement('button');
    refreshButton.type = 'button';
    refreshButton.textContent = 'Обновить';

    controls.appendChild(label);
    controls.appendChild(refreshButton);

    const list = document.createElement('ul');
    list.className = 'currency-list';

    const dateEl = document.createElement('p');
    dateEl.className = 'currency-date';

    const errorEl = document.createElement('p');
    errorEl.className = 'currency-error';

    function showRates(rates) {
      list.innerHTML = '';
      for (const code of CURRENCIES) {
        if (code === base || typeof rates[code] !== 'number') continue;

        const item = document.createElement('li');
        item.className = 'currency-item';

        const codeEl = document.createElement('span');
        codeEl.className = 'currency-code';
        codeEl.textContent = code;

        const valueEl = document.createElement('span');
        valueEl.className = 'currency-value';
        valueEl.textContent = formatRate(rates[code]);

        item.appendChild(codeEl);
        item.appendChild(valueEl);
        list.appendChild(item);
      }
    }

    async function load() {
      const currentRequest = ++requestId;
      refreshButton.disabled = true;
      select.disabled = true;
      errorEl.textContent = '';

      if (!list.children.length) {
        dateEl.textContent = 'Загрузка…';
      }

      try {
        const { rates, date } = await fetchRates(base);
        if (currentRequest !== requestId) return;
        showRates(rates);
        dateEl.textContent = `Данные ЕЦБ на ${date}`;
      } catch {
        if (currentRequest !== requestId) return;
        if (!list.children.length) dateEl.textContent = '';
        errorEl.textContent = 'Не удалось загрузить курсы. Проверьте подключение к сети и попробуйте ещё раз.';
      } finally {
        if (currentRequest === requestId) {
          refreshButton.disabled = false;
          select.disabled = false;
        }
      }
    }

    select.addEventListener('change', () => {
      base = select.value;
      storage.set(BASE_KEY, base);
      list.innerHTML = '';
      load();
    });
    refreshButton.addEventListener('click', load);

    container.appendChild(controls);
    container.appendChild(list);
    container.appendChild(dateEl);
    container.appendChild(errorEl);

    load();
  },
};