const ZONES = [
    { label: 'Москва', timeZone: 'Europe/Moscow' },
    { label: 'Лондон', timeZone: 'Europe/London' },
    { label: 'Нью-Йорк', timeZone: 'America/New_York' },
    { label: 'Токио', timeZone: 'Asia/Tokyo' },
  ];
  
  let timerId = null;
  
  function createTimeFormatter(timeZone) {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
  }
  
  function createDateFormatter(timeZone) {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }
  
  export default {
    id: 'worldclock',
    title: 'Мировые часы',
  
    init() {},
  
    render(container) {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
  
      const list = document.createElement('ul');
      list.className = 'worldclock-list';
  
      const rows = ZONES.map((zone) => {
        const item = document.createElement('li');
        item.className = 'worldclock-item';
  
        const info = document.createElement('div');
  
        const cityEl = document.createElement('div');
        cityEl.className = 'worldclock-city';
        cityEl.textContent = zone.label;
  
        const dateEl = document.createElement('div');
        dateEl.className = 'worldclock-date';
  
        info.appendChild(cityEl);
        info.appendChild(dateEl);
  
        const timeEl = document.createElement('div');
        timeEl.className = 'worldclock-time';
  
        item.appendChild(info);
        item.appendChild(timeEl);
        list.appendChild(item);
  
        return {
          timeEl,
          dateEl,
          timeFormatter: createTimeFormatter(zone.timeZone),
          dateFormatter: createDateFormatter(zone.timeZone),
        };
      });
  
      function tick() {
        const now = new Date();
        for (const row of rows) {
          row.timeEl.textContent = row.timeFormatter.format(now);
          row.dateEl.textContent = row.dateFormatter.format(now);
        }
      }
  
      tick();
      timerId = setInterval(tick, 1000);
  
      container.appendChild(list);
    },
  };