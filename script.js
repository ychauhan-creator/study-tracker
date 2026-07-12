// Elements
const subjectInput = document.getElementById('subjectInput');
const topicInput = document.getElementById('topicInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const summaryText = document.getElementById('summaryText');
const progressFill = document.getElementById('progressFill');
const endDayBtn = document.getElementById('endDayBtn');
const dayMessage = document.getElementById('dayMessage');

const greetingText = document.getElementById('greetingText');
const todayDate = document.getElementById('todayDate');

const timerLabel = document.getElementById('timerLabel');
const timerTime = document.getElementById('timerTime');
const startTimerBtn = document.getElementById('startTimerBtn');
const pauseTimerBtn = document.getElementById('pauseTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');
const workMinutesInput = document.getElementById('workMinutesInput');
const breakMinutesInput = document.getElementById('breakMinutesInput');
const sessionsCountSpan = document.getElementById('sessionsCount');
const focusMinutesSpan = document.getElementById('focusMinutes');

// State
let tasks = []; // {subject, topic, done}
let timerInterval = null;
let isWorkPhase = true;
let remainingSeconds = 25 * 60;
let sessionsCount = 0;
let focusMinutesToday = 0;

// Greeting + date
function updateHeader() {
  const now = new Date();
  const hours = now.getHours();
  let greeting = 'Good night';
  if (hours >= 5 && hours < 12) greeting = 'Good morning';
  else if (hours >= 12 && hours < 17) greeting = 'Good afternoon';
  else if (hours >= 17 && hours < 22) greeting = 'Good evening';
  greetingText.textContent = greeting;

  const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  todayDate.textContent = now.toLocaleDateString(undefined, options);
}

updateHeader();

// Load tasks
const savedTasks = localStorage.getItem('studyTasks');
if (savedTasks) {
  tasks = JSON.parse(savedTasks);
  renderTasks();
  updateProgress();
}

// Load stats
const savedStats = localStorage.getItem('studyStats');
if (savedStats) {
  const stats = JSON.parse(savedStats);
  // Optional: you could reset daily, but here we keep it simple
  sessionsCount = stats.sessionsCount || 0;
  focusMinutesToday = stats.focusMinutesToday || 0;
  updateStatsDisplay();
}

// Tasks

addBtn.addEventListener('click', () => {
  const subject = subjectInput.value.trim();
  const topic = topicInput.value.trim();
  if (!subject || !topic) return;

  tasks.push({ subject, topic, done: false });
  saveTasks();
  renderTasks();
  updateProgress();

  subjectInput.value = '';
  topicInput.value = '';
});

function renderTasks() {
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    if (task.done) {
      li.classList.add('completed');
    }

    const infoDiv = document.createElement('div');
    infoDiv.className = 'task-info';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;

    checkbox.addEventListener('change', () => {
      tasks[index].done = checkbox.checked;
      saveTasks();
      updateProgress();
      renderTasks(); // re-apply completed style
    });

    const textSpan = document.createElement('span');
    textSpan.textContent = `${task.subject} - ${task.topic}`;

    infoDiv.appendChild(checkbox);
    infoDiv.appendChild(textSpan);

    li.appendChild(infoDiv);
    taskList.appendChild(li);
  });
}

function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;

  summaryText.textContent = `${completed} completed / ${total} total`;

  const percent = total ? (completed / total) * 100 : 0;
  progressFill.style.width = `${percent}%`;
}

function saveTasks() {
  localStorage.setItem('studyTasks', JSON.stringify(tasks));
}

// End-of-day check
endDayBtn.addEventListener('click', () => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;

  if (total === 0) {
    dayMessage.textContent = 'No topics planned today. Add some to track your study.';
    return;
  }

  const ratio = completed / total;

  if (ratio === 1) {
    dayMessage.textContent = 'Perfect! You studied everything you planned today.';
  } else if (ratio >= 0.6) {
    dayMessage.textContent = 'Good job, you were mostly consistent today.';
  } else if (ratio > 0) {
    dayMessage.textContent = 'You studied some topics, but you can push a bit more tomorrow.';
  } else {
    dayMessage.textContent = 'You did not study the planned topics today. Try smaller, realistic goals tomorrow.';
  }
});

// Timer

function updateTimerDisplay() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  timerTime.textContent = `${mm}:${ss}`;
}

function startTimer() {
  if (timerInterval) return;

  timerInterval = setInterval(() => {
    remainingSeconds--;
    updateTimerDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;

      if (isWorkPhase) {
        sessionsCount++;
        focusMinutesToday += parseInt(workMinutesInput.value || '25', 10);
        saveStats();
        updateStatsDisplay();
      }

      // Switch phase
      isWorkPhase = !isWorkPhase;
      const nextMinutes = isWorkPhase
        ? parseInt(workMinutesInput.value || '25', 10)
        : parseInt(breakMinutesInput.value || '5', 10);
      remainingSeconds = nextMinutes * 60;
      timerLabel.textContent = isWorkPhase ? 'Work' : 'Break';
      updateTimerDisplay();
    }
  }, 1000);
}

function pauseTimer() {
  if (!timerInterval) return;
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  isWorkPhase = true;
  const workMins = parseInt(workMinutesInput.value || '25', 10);
  remainingSeconds = workMins * 60;
  timerLabel.textContent = 'Work';
  updateTimerDisplay();
}

startTimerBtn.addEventListener('click', startTimer);
pauseTimerBtn.addEventListener('click', pauseTimer);
resetTimerBtn.addEventListener('click', resetTimer);

workMinutesInput.addEventListener('change', () => {
  if (isWorkPhase) {
    const workMins = parseInt(workMinutesInput.value || '25', 10);
    remainingSeconds = workMins * 60;
    updateTimerDisplay();
  }
});

function saveStats() {
  const stats = {
    sessionsCount,
    focusMinutesToday
  };
  localStorage.setItem('studyStats', JSON.stringify(stats));
}

function updateStatsDisplay() {
  sessionsCountSpan.textContent = sessionsCount;
  focusMinutesSpan.textContent = focusMinutesToday;
}

// Initialize timer display
updateTimerDisplay();