document.addEventListener('DOMContentLoaded', () => {
    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentView = 'list';
    let currentDate = new Date();

    // DOM Elements
    const listViewBtn = document.getElementById('listViewBtn');
    const calendarViewBtn = document.getElementById('calendarViewBtn');
    const listView = document.getElementById('listView');
    const calendarView = document.getElementById('calendarView');

    const todoInput = document.getElementById('todoInput');
    const todoDate = document.getElementById('todoDate');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');

    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const currentMonthYearProp = document.getElementById('currentMonthYear');
    const calendarGrid = document.getElementById('calendarGrid');

    // Helper for Local Date String (YYYY-MM-DD)
    function getTodayStr() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Set default date to today
    todoDate.value = getTodayStr();

    // Initialize
    render();

    // Event Listeners
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // Switch View Logic
    function switchView(view) {
        currentView = view;
        if (view === 'list') {
            listView.classList.remove('hidden');
            calendarView.classList.add('hidden');

            // Update button styles
            listViewBtn.classList.remove('text-neutral-600', 'hover:text-neutral-900');
            listViewBtn.classList.add('bg-black', 'text-white', 'shadow-sm');

            calendarViewBtn.classList.remove('bg-black', 'text-white', 'shadow-sm');
            calendarViewBtn.classList.add('text-neutral-600', 'hover:text-neutral-900');

            renderList();
        } else {
            calendarView.classList.remove('hidden');
            listView.classList.add('hidden');

            // Update button styles
            calendarViewBtn.classList.remove('text-neutral-600', 'hover:text-neutral-900');
            calendarViewBtn.classList.add('bg-black', 'text-white', 'shadow-sm');

            listViewBtn.classList.remove('bg-black', 'text-white', 'shadow-sm');
            listViewBtn.classList.add('text-neutral-600', 'hover:text-neutral-900');

            renderCalendar();
        }
    }

    // Todo Logic
    function addTodo() {
        const text = todoInput.value.trim();
        const date = todoDate.value;

        if (!text) {
            showNotification('할 일을 입력해주세요');
            return;
        }

        const newTodo = {
            id: Date.now(),
            text: text,
            date: date || getTodayStr(),
            completed: false
        };

        todos.push(newTodo);
        saveTodos();

        todoInput.value = '';
        todoInput.focus();

        render();
        showNotification('할 일이 추가되었습니다 ✓');
    }

    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        render();
        showNotification('삭제되었습니다');
    }

    function toggleComplete(id) {
        todos = todos.map(t => {
            if (t.id === id) {
                return { ...t, completed: !t.completed };
            }
            return t;
        });
        saveTodos();
        render();
    }

    function editTodo(id) {
        const todo = todos.find(t => t.id === id);
        const newText = prompt('수정할 내용을 입력하세요:', todo.text);
        if (newText !== null && newText.trim() !== '') {
            todos = todos.map(t => {
                if (t.id === id) {
                    return { ...t, text: newText.trim() };
                }
                return t;
            });
            saveTodos();
            render();
            showNotification('수정되었습니다 ✓');
        }
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function render() {
        if (currentView === 'list') {
            renderList();
        } else {
            renderCalendar();
        }
    }

    // Show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-black text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-slide-right text-sm font-medium';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            notification.style.transition = 'all 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }

    // Render List
    function renderList() {
        todoList.innerHTML = '';
        const sortedTodos = [...todos].sort((a, b) => new Date(a.date) - new Date(b.date));

        if (sortedTodos.length === 0) {
            todoList.innerHTML = `
                <div class="text-center py-16 animate-fade-in-up">
                    <div class="w-20 h-20 bg-neutral-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                        <span class="text-4xl">📝</span>
                    </div>
                    <p class="text-neutral-400 text-sm">아직 할 일이 없습니다</p>
                    <p class="text-neutral-300 text-xs mt-1">새로운 할 일을 추가해보세요</p>
                </div>
            `;
            return;
        }

        sortedTodos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.style.animationDelay = `${index * 0.05}s`;

            const completedClass = todo.completed ? 'opacity-40' : '';
            const textDecoration = todo.completed ? 'line-through' : '';

            li.innerHTML = `
                <div class="bg-white border border-neutral-200 rounded-2xl p-4 hover:border-neutral-300 hover:shadow-sm transition-all duration-200 ${completedClass}">
                    <div class="flex items-center justify-between gap-4">
                        <div class="flex items-center gap-4 flex-1 cursor-pointer" data-action="toggle">
                            <div class="checkbox-custom flex-shrink-0 w-5 h-5 rounded-md border-2 ${todo.completed ? 'bg-black border-black' : 'border-neutral-300'} flex items-center justify-center">
                                ${todo.completed ? '<svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>' : ''}
                            </div>
                            <div class="flex-1 min-w-0">
                                <p class="text-neutral-900 font-medium ${textDecoration} text-sm mb-1">${todo.text}</p>
                                <p class="text-neutral-400 text-xs">${formatDate(todo.date)}</p>
                            </div>
                        </div>
                        <div class="flex gap-2 flex-shrink-0">
                            <button class="edit-btn w-9 h-9 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-all duration-200 flex items-center justify-center active:scale-95" title="수정">
                                <svg class="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
                                </svg>
                            </button>
                            <button class="delete-btn w-9 h-9 bg-neutral-100 hover:bg-red-50 rounded-lg transition-all duration-200 flex items-center justify-center active:scale-95" title="삭제">
                                <svg class="w-4 h-4 text-neutral-600 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            `;

            const toggleArea = li.querySelector('[data-action="toggle"]');
            toggleArea.onclick = () => toggleComplete(todo.id);

            const editBtn = li.querySelector('.edit-btn');
            editBtn.onclick = (e) => {
                e.stopPropagation();
                editTodo(todo.id);
            };

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                deleteTodo(todo.id);
            };

            todoList.appendChild(li);
        });
    }

    // Format date for display
    function formatDate(dateStr) {
        const date = new Date(dateStr + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const diffTime = date - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return '오늘';
        if (diffDays === 1) return '내일';
        if (diffDays === -1) return '어제';

        const month = date.getMonth() + 1;
        const day = date.getDate();
        const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
        const weekday = weekdays[date.getDay()];

        return `${month}월 ${day}일 (${weekday})`;
    }

    // Render Calendar
    function renderCalendar() {
        calendarGrid.innerHTML = '';

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const monthNames = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
        currentMonthYearProp.innerText = `${year}년 ${monthNames[month]}`;

        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();

        // Previous month filler
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day bg-white/50 rounded-xl p-3 border border-transparent';
            dayDiv.innerHTML = `<span class="text-neutral-300 font-semibold text-sm">${prevMonthDays - i}</span>`;
            calendarGrid.appendChild(dayDiv);
        }

        // Current month days
        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

        for (let i = 1; i <= daysInMonth; i++) {
            const dayDiv = document.createElement('div');
            const isToday = isCurrentMonth && i === today.getDate();

            dayDiv.className = `calendar-day bg-white rounded-xl p-3 border ${isToday ? 'border-black shadow-sm' : 'border-neutral-200'}`;

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const dayTodos = todos.filter(t => t.date === dateStr);

            let html = `
                <div class="font-bold text-sm mb-2 ${isToday ? 'text-black' : 'text-neutral-700'}">
                    ${i}
                </div>
            `;

            if (dayTodos.length > 0) {
                html += '<div class="space-y-1.5">';
                dayTodos.slice(0, 3).forEach(todo => {
                    const bgColor = todo.completed ? 'bg-neutral-200 text-neutral-500' : 'bg-black text-white';
                    const textDecoration = todo.completed ? 'line-through' : '';

                    html += `
                        <div class="todo-badge ${bgColor} text-xs px-2 py-1 rounded-lg font-medium ${textDecoration}" 
                             title="${todo.text}">
                            ${todo.text.length > 12 ? todo.text.substring(0, 12) + '...' : todo.text}
                        </div>
                    `;
                });

                if (dayTodos.length > 3) {
                    html += `<div class="text-xs text-neutral-400 font-medium">+${dayTodos.length - 3}</div>`;
                }
                html += '</div>';
            }

            dayDiv.innerHTML = html;

            // Add click listeners to todo badges
            const todoEls = dayDiv.querySelectorAll('.todo-badge');
            todoEls.forEach((el, index) => {
                el.onclick = (e) => {
                    e.stopPropagation();
                    toggleComplete(dayTodos[index].id);
                };
            });

            calendarGrid.appendChild(dayDiv);
        }

        // Next month filler
        const totalCells = firstDayOfMonth + daysInMonth;
        const remainingCells = 7 - (totalCells % 7);

        if (remainingCells < 7) {
            for (let i = 1; i <= remainingCells; i++) {
                const dayDiv = document.createElement('div');
                dayDiv.className = 'calendar-day bg-white/50 rounded-xl p-3 border border-transparent';
                dayDiv.innerHTML = `<span class="text-neutral-300 font-semibold text-sm">${i}</span>`;
                calendarGrid.appendChild(dayDiv);
            }
        }
    }
});
