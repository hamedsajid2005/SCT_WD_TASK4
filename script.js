// Simple To-Do App - Vanilla JS
// Keeps tasks in localStorage and provides add/edit/delete/filter features

const taskForm = document.getElementById('task-form');
const taskNameInput = document.getElementById('task-name');
const taskDateInput = document.getElementById('task-date');
const taskTimeInput = document.getElementById('task-time');
const addBtn = document.getElementById('add-btn');
const clearBtn = document.getElementById('clear-btn');
const taskListEl = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const totalCountEl = document.getElementById('total-count');
const completedCountEl = document.getElementById('completed-count');
const pendingCountEl = document.getElementById('pending-count');
const filterButtons = document.querySelectorAll('.filter-btn');

let tasks = []; // {id, name, date, time, completed}
let currentFilter = 'all';
let editingId = null;

// Load tasks from localStorage
function loadTasks(){
  try{
    const raw = localStorage.getItem('tasks_v1');
    tasks = raw ? JSON.parse(raw) : [];
  }catch(e){
    tasks = [];
    console.error('Failed to load tasks', e);
  }
}

// Save tasks to localStorage
function saveTasks(){
  localStorage.setItem('tasks_v1', JSON.stringify(tasks));
}

// Utility: format date/time for display
function formatDue(dateStr, timeStr){
  if(!dateStr && !timeStr) return 'No due date';
  const parts = [];
  if(dateStr){
    const d = new Date(dateStr);
    parts.push(d.toLocaleDateString(undefined, {month:'short', day:'numeric'}));
  }
  if(timeStr){
    const t = timeStr;
    parts.push(t);
  }
  return parts.join(' • ');
}

// Render tasks based on currentFilter
function renderTasks(){
  taskListEl.innerHTML = '';
  const filtered = tasks.filter(t => {
    if(currentFilter === 'all') return true;
    if(currentFilter === 'pending') return !t.completed;
    if(currentFilter === 'completed') return t.completed;
    return true;
  });

  if(filtered.length === 0){
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
  }

  filtered.forEach(task => {
    const card = document.createElement('div');
    card.className = 'task-card' + (task.completed ? ' completed' : '');

    // Overdue indicator (simple check)
    if(task.date){
      const due = new Date(task.date + 'T' + (task.time || '00:00'));
      const now = new Date();
      if(!task.completed && due < now) card.classList.add('overdue');
    }

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    const info = document.createElement('div');
    info.className = 'task-info';

    const head = document.createElement('div');
    head.className = 'task-head';

    const name = document.createElement('div');
    name.className = 'task-name';
    name.textContent = task.name;

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.textContent = formatDue(task.date, task.time);

    head.appendChild(name);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.textContent = 'Edit';
    editBtn.title = 'Edit task';
    editBtn.addEventListener('click', () => startEdit(task.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.textContent = 'Delete';
    delBtn.title = 'Delete task';
    delBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    head.appendChild(actions);

    info.appendChild(head);
    info.appendChild(meta);

    card.appendChild(checkbox);
    card.appendChild(info);

    taskListEl.appendChild(card);
  });

  updateStats();
}

// Add or save a task
function submitTask(e){
  e.preventDefault();
  const name = taskNameInput.value.trim();
  const date = taskDateInput.value || '';
  const time = taskTimeInput.value || '';

  if(!name){
    alert('Please enter a task name.');
    return;
  }

  if(editingId){
    // Update existing
    const idx = tasks.findIndex(t => t.id === editingId);
    if(idx !== -1){
      tasks[idx].name = name;
      tasks[idx].date = date;
      tasks[idx].time = time;
      editingId = null;
      addBtn.textContent = 'Add Task';
    }
  } else {
    const newTask = {
      id: Date.now().toString(),
      name,
      date,
      time,
      completed: false
    };
    tasks.unshift(newTask);
  }

  saveTasks();
  renderTasks();
  taskForm.reset();
}

// Start editing a task: populate form
function startEdit(id){
  const task = tasks.find(t => t.id === id);
  if(!task) return;
  taskNameInput.value = task.name;
  taskDateInput.value = task.date || '';
  taskTimeInput.value = task.time || '';
  editingId = id;
  addBtn.textContent = 'Save Task';
  taskNameInput.focus();
}

// Delete with confirmation
function deleteTask(id){
  const task = tasks.find(t => t.id === id);
  if(!task) return;
  const ok = confirm(`Delete task: "${task.name}"? This cannot be undone.`);
  if(!ok) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

// Toggle completed status
function toggleComplete(id){
  const t = tasks.find(x => x.id === id);
  if(!t) return;
  t.completed = !t.completed;
  saveTasks();
  renderTasks();
}

// Update statistics
function updateStats(){
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  pendingCountEl.textContent = pending;
}

// Clear form
function clearForm(){
  taskForm.reset();
  editingId = null;
  addBtn.textContent = 'Add Task';
}

// Change filter
function setFilter(filter){
  currentFilter = filter;
  filterButtons.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
  renderTasks();
}

// Event listeners
taskForm.addEventListener('submit', submitTask);
clearBtn.addEventListener('click', clearForm);
filterButtons.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));

// Initialize app
function init(){
  loadTasks();
  renderTasks();
}

init();
