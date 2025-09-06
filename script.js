// Daily Remind - script.js

document.addEventListener('DOMContentLoaded', () => {
    // Tab switching logic
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const authButtons = document.querySelectorAll('.auth-btn');
    const loginContent = document.getElementById('login-content');
    const signupContent = document.getElementById('signup-content');

    function showTab(tab) {
        // Hide all tab contents
        tabContents.forEach(tc => tc.style.display = 'none');
        // Remove active class from all tab and auth buttons
        tabButtons.forEach(btn => btn.classList.remove('active'));
        authButtons.forEach(btn => btn.classList.remove('active'));

        // Show only the selected tab's content
        if (tab === 'login') {
            loginContent.style.display = 'block';
            document.getElementById('login-tab').classList.add('active');
        } else if (tab === 'signup') {
            signupContent.style.display = 'block';
            document.getElementById('signup-tab').classList.add('active');
        } else {
            document.getElementById(`${tab}-content`).style.display = 'block';
            const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
            if (btn) btn.classList.add('active');
        }

        // Render only the relevant content for the selected tab
        switch(tab) {
            case 'reminders':
                renderReminders();
                break;
            case 'edit':
                renderEditList();
                break;
            case 'recurring':
                renderRecurringList();
                break;
            case 'categories':
                renderCategoriesList();
                break;
            case 'done':
                renderDoneList();
                break;
            case 'search':
                renderSearchList();
                break;
            // sound and dark tabs do not need list rendering
        }
    }

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => showTab(btn.dataset.tab));
    });
    authButtons.forEach(btn => {
        btn.addEventListener('click', () => showTab(btn.id.replace('-tab', '')));
    });

    // Default tab
    showTab('reminders');

    // Reminder logic (with new features)
    const form = document.getElementById('reminder-form');
    const reminderList = document.getElementById('reminder-list');
    const reminderText = document.getElementById('reminder-text');
    const reminderTime = document.getElementById('reminder-time');
    const reminderCategory = document.getElementById('reminder-category');
    const reminderRecurring = document.getElementById('reminder-recurring');
    const searchInput = document.getElementById('search-input');
    const doneList = document.getElementById('done-list');
    const editList = document.getElementById('edit-list');
    const recurringList = document.getElementById('recurring-list');
    const categoriesList = document.getElementById('categories-list');
    const searchTabInput = document.getElementById('search-tab-input');
    const searchList = document.getElementById('search-list');
    const soundToggle = document.getElementById('sound-toggle');
    const playSoundBtn = document.getElementById('play-sound-btn');
    const darkModeToggle = document.getElementById('dark-mode-toggle');

    // Sound for notifications
    const notifSound = new Audio('https://cdn.pixabay.com/audio/2022/07/26/audio_124bfae5b2.mp3');

    // Request notification permission
    if (Notification && Notification.permission !== 'granted') {
        Notification.requestPermission();
    }

    // Load reminders from localStorage
    let reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    // Add 'done' property if missing
    reminders.forEach(r => { if (r.done === undefined) r.done = false; });
    saveReminders();
    renderReminders();
    scheduleAllReminders();

    form.addEventListener('submit', e => {
        e.preventDefault();
        const text = reminderText.value.trim();
        const time = reminderTime.value;
        const category = reminderCategory.value;
        const recurring = reminderRecurring.value;
        if (!text || !time) return;
        const reminder = { id: Date.now(), text, time, category, recurring, done: false };
        reminders.push(reminder);
        saveReminders();
        renderReminders();
        scheduleReminder(reminder);
        form.reset();
    });

    function saveReminders() {
        localStorage.setItem('reminders', JSON.stringify(reminders));
    }

    function renderReminders() {
        reminderList.innerHTML = '';
        let filtered = reminders.filter(r => !r.done);
        const q = searchInput.value.trim().toLowerCase();
        if (q) filtered = filtered.filter(r => r.text.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
        filtered.forEach(addReminderToDOM);
    }

    function addReminderToDOM(reminder) {
        const li = document.createElement('li');
        li.innerHTML = `
            <span><b>${reminder.text}</b> <small style="color:#a078ff;">@ ${reminder.time} (${reminder.category}) ${reminder.recurring !== 'none' ? '['+reminder.recurring+']' : ''}</small></span>
            <div>
                <button class="delete-btn">Delete</button>
                <button class="edit-btn">Edit</button>
                <button class="done-btn">Done</button>
            </div>
        `;
        li.querySelector('.delete-btn').onclick = () => {
            reminders = reminders.filter(r => r.id !== reminder.id);
            saveReminders();
            renderReminders();
        };
        li.querySelector('.edit-btn').onclick = () => startEditReminder(reminder);
        li.querySelector('.done-btn').onclick = () => {
            reminder.done = true;
            saveReminders();
            renderReminders();
        };
        reminderList.appendChild(li);
    }

    // Edit tab
    function renderEditList() {
        editList.innerHTML = '';
        const editable = reminders.filter(r => !r.done);
        if (editable.length === 0) {
            editList.innerHTML = '<li style="text-align:center;color:#aaa;">No reminders to edit.</li>';
            return;
        }
        editable.forEach(reminder => {
            const li = document.createElement('li');
            li.innerHTML = `
                <input type="text" value="${reminder.text}" class="edit-text" style="width:40%"> 
                <input type="time" value="${reminder.time}" class="edit-time">
                <select class="edit-category">
                    <option value="Medicine" ${reminder.category==='Medicine'?'selected':''}>Medicine</option>
                    <option value="Recipe" ${reminder.category==='Recipe'?'selected':''}>Recipe</option>
                    <option value="Other" ${reminder.category==='Other'?'selected':''}>Other</option>
                </select>
                <select class="edit-recurring">
                    <option value="none" ${reminder.recurring==='none'?'selected':''}>One Time</option>
                    <option value="daily" ${reminder.recurring==='daily'?'selected':''}>Daily</option>
                    <option value="weekly" ${reminder.recurring==='weekly'?'selected':''}>Weekly</option>
                </select>
                <button class="save-edit-btn">Save</button>
                <button class="delete-btn">Delete</button>
            `;
            li.querySelector('.save-edit-btn').onclick = () => {
                reminder.text = li.querySelector('.edit-text').value;
                reminder.time = li.querySelector('.edit-time').value;
                reminder.category = li.querySelector('.edit-category').value;
                reminder.recurring = li.querySelector('.edit-recurring').value;
                saveReminders();
                renderEditList();
                renderReminders();
            };
            li.querySelector('.delete-btn').onclick = () => {
                reminders = reminders.filter(r => r.id !== reminder.id);
                saveReminders();
                renderEditList();
                renderReminders();
            };
            editList.appendChild(li);
        });
    }

    function startEditReminder(reminder) {
        showTab('edit');
        setTimeout(() => {
            const li = Array.from(editList.children).find(li => li.querySelector('.edit-text').value === reminder.text);
            if (li) li.querySelector('.edit-text').focus();
        }, 100);
    }

    // Recurring tab
    function renderRecurringList() {
        recurringList.innerHTML = '';
        const recs = reminders.filter(r => r.recurring !== 'none' && !r.done);
        if (recs.length === 0) {
            recurringList.innerHTML = '<li style="text-align:center;color:#aaa;">No recurring reminders.</li>';
            return;
        }
        recs.forEach(reminder => {
            const li = document.createElement('li');
            li.innerHTML = `<b>${reminder.text}</b> <small>@ ${reminder.time} (${reminder.category}) [${reminder.recurring}]</small>`;
            recurringList.appendChild(li);
        });
    }

    // Categories tab
    function renderCategoriesList() {
        categoriesList.innerHTML = '';
        const cats = {};
        reminders.forEach(r => {
            if (!cats[r.category]) cats[r.category] = [];
            cats[r.category].push(r);
        });
        if (Object.keys(cats).length === 0) {
            categoriesList.innerHTML = '<li style="text-align:center;color:#aaa;">No categories found.</li>';
            return;
        }
        Object.keys(cats).forEach(cat => {
            const li = document.createElement('li');
            li.innerHTML = `<b>${cat}</b> (${cats[cat].length})<ul style='margin:0.5em 0 0 1em;'>${cats[cat].map(r=>`<li>${r.text} <small>@ ${r.time} [${r.recurring}]</small></li>`).join('')}</ul>`;
            categoriesList.appendChild(li);
        });
    }

    // Done tab
    function renderDoneList() {
        doneList.innerHTML = '';
        const dones = reminders.filter(r => r.done);
        if (dones.length === 0) {
            doneList.innerHTML = '<li style="text-align:center;color:#aaa;">No completed reminders.</li>';
            return;
        }
        dones.forEach(reminder => {
            const li = document.createElement('li');
            li.innerHTML = `<b>${reminder.text}</b> <small>@ ${reminder.time} (${reminder.category})</small>`;
            doneList.appendChild(li);
        });
    }

    // Search tab
    function renderSearchList() {
        searchList.innerHTML = '';
        const q = searchTabInput.value.trim().toLowerCase();
        reminders.filter(r => r.text.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)).forEach(reminder => {
            const li = document.createElement('li');
            li.innerHTML = `<b>${reminder.text}</b> <small>@ ${reminder.time} (${reminder.category})</small>`;
            searchList.appendChild(li);
        });
    }

    // Search in reminders tab
    searchInput.addEventListener('input', renderReminders);
    searchTabInput.addEventListener('input', renderSearchList);

    // Sound tab
    playSoundBtn.addEventListener('click', () => {
        notifSound.play();
    });

    // Dark mode
    darkModeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        document.querySelector('.navbar').classList.toggle('dark-mode');
        document.querySelector('.main-content').classList.toggle('dark-mode');
        tabContents.forEach(tc => tc.classList.toggle('dark-mode'));
        document.querySelectorAll('input, select, button, .tab-btn, .auth-btn, .delete-btn').forEach(el => el.classList.toggle('dark-mode'));
    });

    // Scheduling notifications
    function scheduleAllReminders() {
        reminders.filter(r => !r.done).forEach(scheduleReminder);
    }

    function scheduleReminder(reminder) {
        const now = new Date();
        const [h, m] = reminder.time.split(':').map(Number);
        let reminderTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
        let delay = reminderTime - now;
        if (delay < 0) {
            // If time has passed today, schedule for next occurrence
            if (reminder.recurring === 'weekly') {
                reminderTime.setDate(reminderTime.getDate() + 7);
            } else {
                reminderTime.setDate(reminderTime.getDate() + 1);
            }
            delay = reminderTime - now;
        }
        if (delay > 0 && delay < 8.64e7) { // less than 24h
            setTimeout(() => {
                showNotification(reminder.text);
                if (soundToggle.checked) notifSound.play();
                // Reschedule for next occurrence
                if (reminder.recurring === 'weekly') {
                    reminderTime.setDate(reminderTime.getDate() + 7);
                } else if (reminder.recurring === 'daily') {
                    reminderTime.setDate(reminderTime.getDate() + 1);
                }
                if (reminder.recurring !== 'none') {
                    scheduleReminder(reminder);
                }
            }, delay);
        }
    }

    function showNotification(text) {
        if (Notification && Notification.permission === 'granted') {
            new Notification('Daily Remind', {
                body: text,
                icon: 'https://img.icons8.com/pastel-glyph/64/appointment-reminders--v2.png'
            });
        }
    }

    // Initial render for Reminders tab only
    renderReminders();
});
