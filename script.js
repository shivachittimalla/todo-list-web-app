document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskTitle');
  const categorySelect = document.getElementById('taskCategory');
  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const filterBtns = document.querySelectorAll('.filter-btn');

  const totalCountEl = document.getElementById('totalCount');
  const pendingCountEl = document.getElementById('pendingCount');
  const completedCountEl = document.getElementById('completedCount');

  // State
  let tasks = JSON.parse(localStorage.getItem('ai_tasks')) || [];
  let currentFilter = 'all';

  // Save to LocalStorage
  function saveTasks() {
    localStorage.setItem('ai_tasks', JSON.stringify(tasks));
  }

  // Update UI Stats
  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    totalCountEl.textContent = total;
    pendingCountEl.textContent = pending;
    completedCountEl.textContent = completed;

    if (total === 0) {
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
    }
  }

  // Render Tasks
  function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
      if (currentFilter === 'pending') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });

    if (filteredTasks.length === 0 && tasks.length > 0) {
      emptyState.style.display = 'block';
      emptyState.querySelector('p').textContent = `No ${currentFilter} tasks right now!`;
    } else {
      updateStats();
    }

    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <div class="task-left">
          <div class="custom-checkbox" onclick="toggleTask(${task.id})"></div>
          <span class="task-text">${escapeHtml(task.text)}</span>
          <span class="task-tag">${task.category}</span>
        </div>
        <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete task">✕</button>
      `;

      taskList.appendChild(li);
    });
  }

  // Sanitize Input
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Add Task
  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    const category = categorySelect.value;

    if (!text) return;

    const newTask = {
      id: Date.now(),
      text: text,
      category: category,
      completed: false
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();

    taskInput.value = '';
  });

  // Toggle Complete
  window.toggleTask = function(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks();
    renderTasks();
  };

  // Delete Task
  window.deleteTask = function(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  };

  // Filter Buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  // Initial Load
  renderTasks();
});