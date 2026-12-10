import * as storage from '../storage.js';

const COUNT_KEY = 'pomodoro-count';

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

let completedCycles = 0;
let timerId = null;

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatSeconds(total) {
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

export default {
  id: 'pomodoro',
  title: 'Pomodoro',

  init() {
    const saved = storage.get(COUNT_KEY, 0);
    completedCycles = Number.isInteger(saved) && saved >= 0 ? saved : 0;
  },

  render(container) {
    stopTimer();

    let mode = 'work';
    let remaining = WORK_SECONDS;
    let endTime = null;

    const modeEl = document.createElement('div');
    modeEl.className = 'pomodoro-mode';

    const timeEl = document.createElement('div');
    timeEl.className = 'pomodoro-time';

    const countEl = document.createElement('div');
    countEl.className = 'pomodoro-count';

    const controls = document.createElement('div');
    controls.className = 'pomodoro-controls';

    const startButton = document.createElement('button');
    startButton.type = 'button';
    startButton.textContent = 'Старт';

    const pauseButton = document.createElement('button');
    pauseButton.type = 'button';
    pauseButton.textContent = 'Пауза';

    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.textContent = 'Сброс';

    controls.appendChild(startButton);
    controls.appendChild(pauseButton);
    controls.appendChild(resetButton);

    function update() {
      modeEl.textContent = mode === 'work' ? 'Работа' : 'Отдых';
      timeEl.textContent = formatSeconds(remaining);
      countEl.textContent = `Завершённых рабочих циклов: ${completedCycles}`;
      const running = timerId !== null;
      startButton.disabled = running;
      pauseButton.disabled = !running;
    }

    function switchMode() {
      if (mode === 'work') {
        completedCycles += 1;
        storage.set(COUNT_KEY, completedCycles);
        mode = 'break';
        remaining = BREAK_SECONDS;
      } else {
        mode = 'work';
        remaining = WORK_SECONDS;
      }
    }

    function tick() {
      remaining = Math.max(0, Math.round((endTime - Date.now()) / 1000));
      if (remaining <= 0) {
        stopTimer();
        switchMode();
      }
      update();
    }

    function start() {
      stopTimer();
      endTime = Date.now() + remaining * 1000;
      timerId = setInterval(tick, 1000);
      update();
    }

    function pause() {
      if (timerId === null) return;
      remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      stopTimer();
      endTime = null;
      update();
    }

    function reset() {
      stopTimer();
      mode = 'work';
      remaining = WORK_SECONDS;
      endTime = null;
      update();
    }

    startButton.addEventListener('click', start);
    pauseButton.addEventListener('click', pause);
    resetButton.addEventListener('click', reset);

    container.appendChild(modeEl);
    container.appendChild(timeEl);
    container.appendChild(controls);
    container.appendChild(countEl);
    update();
  },
};