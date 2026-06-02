// Массив для хранения задач
let tasks = [];

// Получение элементов со страницы
const form = document.getElementById('taskForm');
const editId = document.getElementById('editId');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const dateInput = document.getElementById('date');
const priorityInput = document.getElementById('priority');
const statusInput = document.getElementById('status');

const titleError = document.getElementById('titleError');
const dateError = document.getElementById('dateError');

const searchInput = document.getElementById('search');
const filterStatus = document.getElementById('filterStatus');
const filterPriority = document.getElementById('filterPriority');
const sortInput = document.getElementById('sort');

const taskList = document.getElementById('taskList');
const formTitle = document.getElementById('formTitle');

const countAll = document.getElementById('countAll');
const countPlanned = document.getElementById('countPlanned');
const countWork = document.getElementById('countWork');
const countDone = document.getElementById('countDone');

const clearFormButton = document.getElementById('clearForm');
const deleteDoneButton = document.getElementById('deleteDone');

// Подписи для вывода на страницу
const priorityNames = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий'
};

const statusNames = {
  planned: 'Запланирована',
  work: 'В работе',
  done: 'Завершена'
};

// Загрузка задач из localStorage
function loadTasks() {
  const data = localStorage.getItem('tasks');

  if (data) {
    tasks = JSON.parse(data);
  }
}

// Сохранение задач в localStorage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Создание id для задачи
function createId() {
  return Date.now().toString();
}

// Проверка формы
function validateForm() {
  let isValid = true;

  titleError.textContent = '';
  dateError.textContent = '';

  if (titleInput.value.trim() === '') {
    titleError.textContent = 'Введите название задачи';
    isValid = false;
  }

  if (dateInput.value === '') {
    dateError.textContent = 'Выберите дату';
    isValid = false;
  }

  return isValid;
}

// Добавление или изменение задачи
function saveTask(event) {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const task = {
    id: editId.value || createId(),
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    date: dateInput.value,
    priority: priorityInput.value,
    status: statusInput.value
  };

  // Если id уже есть, значит редактируем задачу
  if (editId.value) {
    tasks = tasks.map(function(item) {
      if (item.id === editId.value) {
        return task;
      }

      return item;
    });
  } else {
    // Проверка уникальности id
    const isIdExists = tasks.some(function(item) {
      return item.id === task.id;
    });

    if (!isIdExists) {
      tasks.push(task);
    }
  }

  saveTasks();
  clearForm();
  showTasks();
}

// Очистка формы
function clearForm() {
  form.reset();
  editId.value = '';
  formTitle.textContent = 'Добавление задачи';
  titleError.textContent = '';
  dateError.textContent = '';
}

// Удаление задачи
function deleteTask(id) {
  const agree = confirm('Удалить задачу?');

  if (agree) {
    tasks = tasks.filter(function(task) {
      return task.id !== id;
    });

    saveTasks();
    showTasks();
  }
}

// Заполнение формы для редактирования
function editTask(id) {
  const task = tasks.find(function(item) {
    return item.id === id;
  });

  if (!task) {
    return;
  }

  editId.value = task.id;
  titleInput.value = task.title;
  descriptionInput.value = task.description;
  dateInput.value = task.date;
  priorityInput.value = task.priority;
  statusInput.value = task.status;

  formTitle.textContent = 'Редактирование задачи';
  window.scrollTo(0, 0);
}

// Отметка задачи как выполненной
function completeTask(id) {
  tasks = tasks.map(function(task) {
    if (task.id === id) {
      task.status = task.status === 'done' ? 'planned' : 'done';
    }

    return task;
  });

  saveTasks();
  showTasks();
}

// Удаление всех завершенных задач
function deleteDoneTasks() {
  tasks = tasks.filter(function(task) {
    return task.status !== 'done';
  });

  saveTasks();
  showTasks();
}

// Проверка просроченной задачи
function isOverdue(task) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const taskDate = new Date(task.date);

  return task.status !== 'done' && taskDate < today;
}

// Фильтрация задач
function getFilteredTasks() {
  const searchText = searchInput.value.toLowerCase();
  const statusValue = filterStatus.value;
  const priorityValue = filterPriority.value;

  return tasks.filter(function(task) {
    const byTitle = task.title.toLowerCase().includes(searchText);
    const byStatus = statusValue === 'all' || task.status === statusValue;
    const byPriority = priorityValue === 'all' || task.priority === priorityValue;

    return byTitle && byStatus && byPriority;
  });
}

// Сортировка задач
function getSortedTasks(list) {
  const result = list.slice();

  if (sortInput.value === 'date') {
    result.sort(function(a, b) {
      return new Date(a.date) - new Date(b.date);
    });
  }

  if (sortInput.value === 'title') {
    result.sort(function(a, b) {
      return a.title.localeCompare(b.title);
    });
  }

  if (sortInput.value === 'priority') {
    const weights = {
      high: 3,
      medium: 2,
      low: 1
    };

    result.sort(function(a, b) {
      return weights[b.priority] - weights[a.priority];
    });
  }

  return result;
}

// Вывод статистики
function showStats() {
  countAll.textContent = tasks.length;

  countPlanned.textContent = tasks.filter(function(task) {
    return task.status === 'planned';
  }).length;

  countWork.textContent = tasks.filter(function(task) {
    return task.status === 'work';
  }).length;

  countDone.textContent = tasks.filter(function(task) {
    return task.status === 'done';
  }).length;
}

// Вывод задач на страницу
function showTasks() {
  taskList.innerHTML = '';

  const filteredTasks = getFilteredTasks();
  const sortedTasks = getSortedTasks(filteredTasks);

  showStats();

  if (sortedTasks.length === 0) {
    taskList.innerHTML = '<div class="empty">Задачи не найдены</div>';
    return;
  }

  sortedTasks.forEach(function(task) {
    const taskElement = document.createElement('div');
    taskElement.className = 'task ' + task.priority;

    if (task.status === 'done') {
      taskElement.classList.add('done');
    }

    if (isOverdue(task)) {
      taskElement.classList.add('overdue');
    }

    let overdueText = '';

    if (isOverdue(task)) {
      overdueText = '<p><b>Задача просрочена</b></p>';
    }

    taskElement.innerHTML = `
      <h3>${task.title}</h3>
      <p>${task.description || 'Описание не указано'}</p>
      <p class="task-info">Дата: ${task.date}</p>
      <p class="task-info">Приоритет: ${priorityNames[task.priority]}</p>
      <p class="task-info">Статус: ${statusNames[task.status]}</p>
      ${overdueText}
      <div class="task-actions">
        <button onclick="completeTask('${task.id}')">Выполнено</button>
        <button onclick="editTask('${task.id}')">Редактировать</button>
        <button onclick="deleteTask('${task.id}')">Удалить</button>
      </div>
    `;

    taskList.appendChild(taskElement);
  });
}

// Обработчики событий
form.addEventListener('submit', saveTask);
clearFormButton.addEventListener('click', clearForm);
deleteDoneButton.addEventListener('click', deleteDoneTasks);

searchInput.addEventListener('input', showTasks);
filterStatus.addEventListener('change', showTasks);
filterPriority.addEventListener('change', showTasks);
sortInput.addEventListener('change', showTasks);

// Запуск приложения
loadTasks();
showTasks();
