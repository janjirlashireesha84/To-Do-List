
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");
const submitButton = document.getElementById("submitButton");

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let editingId = null;

// Save tasks in browser storage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        const matchesSearch =
            task.title.toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {

        const row = document.createElement("div");
        row.className = "task-item";

        if (task.completed) {
            row.classList.add("completed");
        }

        // Task name and checkbox
        const nameCell = document.createElement("div");
        nameCell.className = "task-name";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
            displayTasks();
        });

        const title = document.createElement("span");
        title.className = "task-title";
        title.textContent = task.title;

        nameCell.append(checkbox, title);

        // Priority
        const priorityCell = document.createElement("span");
        priorityCell.className = `priority ${task.priority}`;
        priorityCell.textContent = task.priority;

        // Due date
        const dateCell = document.createElement("span");
        dateCell.textContent = task.date || "No date";

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(editButton, deleteButton);

        row.append(
            nameCell,
            priorityCell,
            dateCell,
            actions
        );

        taskList.appendChild(row);
    });

    updateStatistics();
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    if (editingId !== null) {

        const task = tasks.find(t => t.id === editingId);

        if (task) {
            task.title = title;
            task.priority = priorityInput.value;
            task.date = dateInput.value;
        }

        editingId = null;
        submitButton.textContent = "Add Task";

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            priority: priorityInput.value,
            date: dateInput.value,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    taskForm.reset();
    priorityInput.value = "Medium";

    displayTasks();
});

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    taskInput.value = task.title;
    priorityInput.value = task.priority;
    dateInput.value = task.date;

    editingId = id;
    submitButton.textContent = "Update Task";

    taskInput.focus();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    if (editingId === id) {
        editingId = null;
        taskForm.reset();
        priorityInput.value = "Medium";
        submitButton.textContent = "Add Task";
    }

    saveTasks();
    displayTasks();
}

// Filter tasks
document.querySelectorAll(".nav").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".nav").forEach(nav => {
            nav.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayTasks();
    });

});

// Search tasks
searchInput.addEventListener("input", displayTasks);

// Update statistics
function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;
}

// Show saved tasks when application opens
displayTasks();
