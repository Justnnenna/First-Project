// State Management
let todos = JSON.parse(localStorage.getItem('zen-todos')) || [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const itemsLeft = document.getElementById('items-left');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialize
function init() {
    renderTodos();
    updateStats();
    
    // Form Submission
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    // Clear Completed
    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Filter Controls
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });
}

// Actions
function addTodo(text) {
    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(todo);
    saveAndRender();
}

function toggleTodo(id) {
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveAndRender();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveAndRender();
}

function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveAndRender();
}

// Storage
function saveToLocalStorage() {
    localStorage.setItem('zen-todos', JSON.stringify(todos));
}

function saveAndRender() {
    saveToLocalStorage();
    renderTodos();
    updateStats();
}

// UI Rendering
function renderTodos() {
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'glass-card';
        emptyMsg.style.padding = '2rem';
        emptyMsg.style.textAlign = 'center';
        emptyMsg.style.color = 'var(--text-muted)';
        emptyMsg.innerHTML = `No ${currentFilter !== 'all' ? currentFilter : ''} tasks found.`;
        todoList.appendChild(emptyMsg);
        return;
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item glass-card ${todo.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <div class="checkbox-wrapper">
                <div class="todo-checkbox" onclick="toggleTodo(${todo.id})">
                    <i data-lucide="check"></i>
                </div>
            </div>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})" aria-label="Delete todo">
                <i data-lucide="trash-2"></i>
            </button>
        `;

        todoList.appendChild(li);
    });

    // Re-initialize icons for new elements
    if (window.lucide) {
        lucide.createIcons();
    }
}

function updateStats() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    itemsLeft.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

// Utilities
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Start App
init();
