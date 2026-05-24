document.addEventListener('DOMContentLoaded', () => {
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    const totalTasksCount = document.getElementById('total-tasks-count');
    const completedTasksCount = document.getElementById('completed-tasks-count');
    const progressBar = document.getElementById('progress-bar');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateDisplay = document.getElementById('date-display');

    // Initialize App
    init();

    function init() {
        setDate();
        renderTasks();
        setupEventListeners();
    }

    // Set current date in header
    function setDate() {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }

    // Event Listeners Setup
    function setupEventListeners() {
        // Add new task
        todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            addTask();
        });

        // Handle task actions (complete, delete) via event delegation
        todoList.addEventListener('click', (e) => {
            const listItem = e.target.closest('li');
            if (!listItem) return;

            const taskId = parseInt(listItem.dataset.id);

            if (e.target.matches('input[type="checkbox"]')) {
                toggleTaskStatus(taskId);
            } else if (e.target.closest('.delete-btn')) {
                deleteTask(taskId);
            }
        });

        // Handle filters
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active filter styling
                filterBtns.forEach(b => {
                    b.classList.remove('text-blue-600', 'active');
                    b.classList.add('hover:text-gray-800');
                });
                btn.classList.add('text-blue-600', 'active');
                btn.classList.remove('hover:text-gray-800');

                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });

        // Clear completed tasks
        clearCompletedBtn.addEventListener('click', clearCompleted);
    }

    // --- Core Logic Functions ---

    function addTask() {
        const text = todoInput.value.trim();
        
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
        todoInput.value = ''; // Clear input
        
        saveAndRender();
    }

    function toggleTaskStatus(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAndRender();
    }

    function deleteTask(id) {
        // Find element to add exit animation before removing
        const elementToRemove = document.querySelector(`li[data-id="${id}"]`);
        if(elementToRemove) {
            elementToRemove.style.transition = 'all 0.3s ease';
            elementToRemove.style.opacity = '0';
            elementToRemove.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveAndRender();
            }, 300); // Wait for animation to finish
        } else {
            tasks = tasks.filter(task => task.id !== id);
            saveAndRender();
        }
    }

    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveAndRender();
    }

    // --- Rendering & UI Updates ---

    function saveAndRender() {
        // Save to local storage
        localStorage.setItem('tasks', JSON.stringify(tasks));
        
        // Update UI
        renderTasks();
        updateStats();
    }

    function renderTasks() {
        // Filter tasks based on current selection
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }

        // Clear current list
        todoList.innerHTML = '';

        // Handle empty state
        if (filteredTasks.length === 0) {
            todoList.classList.add('hidden');
            emptyState.classList.remove('hidden');
            // Update empty state text based on filter
            const emptyText = emptyState.querySelector('p');
            if(currentFilter === 'active') emptyText.textContent = "No active tasks";
            else if(currentFilter === 'completed') emptyText.textContent = "No completed tasks";
            else emptyText.textContent = "No tasks yet";
        } else {
            todoList.classList.remove('hidden');
            emptyState.classList.add('hidden');

            // Render each task
            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = 'task-item flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl group transition-colors border border-transparent hover:border-gray-100';
                li.dataset.id = task.id;

                li.innerHTML = `
                    <div class="flex items-center gap-4 flex-1">
                        <input 
                            type="checkbox" 
                            class="custom-checkbox focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            ${task.completed ? 'checked' : ''}
                            aria-label="Mark task as complete"
                        >
                        <span class="text-gray-800 font-medium text-sm sm:text-base break-words w-full pr-4 ${task.completed ? 'completed-text' : ''}">
                            ${escapeHTML(task.text)}
                        </span>
                    </div>
                    <button 
                        class="delete-btn text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none"
                        aria-label="Delete task"
                    >
                        <i class="fas fa-trash-alt"></i>
                    </button>
                `;
                todoList.appendChild(li);
            });
        }
    }

    function updateStats() {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        const activeTasks = totalTasks - completedTasks;

        // Update counters
        totalTasksCount.textContent = totalTasks;
        completedTasksCount.textContent = completedTasks;
        
        // Update items left text
        itemsLeft.textContent = `${activeTasks} item${activeTasks !== 1 ? 's' : ''} left`;

        // Update progress bar
        const progressPercentage = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;
        progressBar.style.width = `${progressPercentage}%`;

        // Show/hide clear completed button
        if (completedTasks > 0) {
            clearCompletedBtn.classList.remove('hidden');
        } else {
            clearCompletedBtn.classList.add('hidden');
        }
    }

    // Utility function to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});