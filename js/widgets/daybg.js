function pad(n) {
    return String(n).padStart(2, '0');
  }
  
  function todaySeed() {
    const now = new Date();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
  
  function buildUrl(seed) {
    return `https://picsum.photos/seed/mydash-${seed}/800/450`;
  }
  
  export default {
    id: 'daybg',
    title: 'Фото дня',
  
    init() {},
  
    render(container) {
      const seed = todaySeed();
  
      const image = document.createElement('img');
      image.className = 'daybg-image';
      image.alt = `Фото дня за ${seed}`;
      image.loading = 'lazy';
  
      const caption = document.createElement('p');
      caption.className = 'daybg-caption';
      caption.textContent = `Фото дня: ${seed}`;
  
      const errorEl = document.createElement('p');
      errorEl.className = 'daybg-error';
  
      image.addEventListener('error', () => {
        image.hidden = true;
        errorEl.textContent = 'Не удалось загрузить фото. Проверьте подключение к сети.';
      });
  
      image.src = buildUrl(seed);
  
      container.appendChild(image);
      container.appendChild(caption);
      container.appendChild(errorEl);
    },
  };