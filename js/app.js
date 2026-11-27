
import {
    addTask,
    getTasks,
    completeTask,
    deleteTask
} from "./tasks.js";

import { initVoice } from "./voice.js";

const taskForm = document.getElementById("task-form");
const taskNameInput = document.getElementById("task-name");
const taskDurationInput = document.getElementById("task-duration");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const currentDate = document.getElementById("current-date");

currentDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

function notifyScheduleUpdate() {
    window.dispatchEvent(new Event("taskflow:update"));
}

function renderTasks() {
    const tasks = getTasks();

    taskList.innerHTML = "";

    const completedCount = tasks.filter(task => task.completed).length;

    taskCount.textContent =
        `${tasks.length} tasks · ${completedCount} completed`;

    if (tasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No tasks yet. Add your first activity!";
        taskList.appendChild(empty);
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("strong");
        name.textContent = task.name;

        const duration = document.createElement("p");
        duration.textContent = `${task.duration} minutes`;

        info.append(name, duration);

        if (task.completed) {
            const label = document.createElement("span");
            label.className = "completed-label";
            label.textContent = "✓ Completed";
            info.appendChild(label);
        }

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent =
            task.completed ? "Completed" : "Complete";
        completeButton.disabled = task.completed;

        completeButton.addEventListener("click", () => {
            completeTask(task.id);
            renderTasks();
            notifyScheduleUpdate();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
            renderTasks();
            notifyScheduleUpdate();
        });

        actions.append(completeButton, deleteButton);
        item.append(info, actions);
        taskList.appendChild(item);
    });
}

function createTask(name, duration) {
    const cleanName = name.trim();
    const minutes = Number(duration);

    if (!cleanName || !Number.isFinite(minutes) || minutes <= 0) {
        alert("Please enter a valid task name and duration.");
        return false;
    }

    addTask(cleanName, minutes);
    renderTasks();
    notifyScheduleUpdate();

    return true;
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const added = createTask(
        taskNameInput.value,
        taskDurationInput.value
    );

    if (added) {
        taskNameInput.value = "";
        taskDurationInput.value = "";
    }
});

initVoice({
    onAddTask: (name, duration) => {
        createTask(name, duration);
    }
});

window.addEventListener("taskflow:update", renderTasks);

renderTasks();
