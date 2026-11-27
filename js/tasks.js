
const STORAGE_KEY = "taskflow_tasks";

function loadTasks() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

let tasks = loadTasks();

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Add a task
export function addTask(name, duration) {
    const task = {
        id: Date.now() + Math.random(),
        name: name.trim(),
        duration: Number(duration),
        completed: false,
        completedAt: null,
        scheduledStart: null,
        scheduledEnd: null
    };

    tasks.push(task);
    saveTasks();

    return task;
}

// Get all tasks
export function getTasks() {
    return tasks;
}

// Update a task's planned time
export function setTaskSchedule(id, start, end) {
    const task = tasks.find(task => task.id === id);

    if (!task || task.completed) return;

    task.scheduledStart = start;
    task.scheduledEnd = end;

    saveTasks();
}

// Complete a task

export function completeTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task || task.completed) return;

    const now = new Date();

    const actualCompletion =
        now.getHours() * 60 + now.getMinutes();

    const plannedEnd = Number.isFinite(task.scheduledEnd)
        ? task.scheduledEnd
        : actualCompletion;

    task.completed = true;
    task.completedAt = now.getTime();

    // Do not pull the next task earlier than planned.
    // If this task took longer, start the next task
    // from the actual completion time.
    task.resumeAt = Math.max(
        actualCompletion,
        plannedEnd
    );

    saveTasks();
}


// Delete a task
export function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
}
