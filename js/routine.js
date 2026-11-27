
const ROUTINE_KEY = "taskflow_routine";
const BLOCKS_KEY = "taskflow_blocks";

const routineForm = document.getElementById("routine-form");
const dayStartInput = document.getElementById("day-start");
const dayEndInput = document.getElementById("day-end");
const routineStatus = document.getElementById("routine-status");

const blockedTimeForm = document.getElementById("blocked-time-form");
const blockNameInput = document.getElementById("block-name");
const blockTypeInput = document.getElementById("block-type");
const blockStartInput = document.getElementById("block-start");
const blockEndInput = document.getElementById("block-end");
const blockedTimeList = document.getElementById("blocked-time-list");

function loadData(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

let dailyRoutine = loadData(ROUTINE_KEY, {
    start: "06:00",
    end: "22:00"
});

let blockedTimes = loadData(BLOCKS_KEY, []);

function saveRoutine() {
    localStorage.setItem(ROUTINE_KEY, JSON.stringify(dailyRoutine));
}

function saveBlocks() {
    localStorage.setItem(BLOCKS_KEY, JSON.stringify(blockedTimes));
}

function toMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

function getToday() {
    return new Date().toDateString();
}

function isCompletedToday(block) {
    return block.completedDate === getToday();
}

function updateSchedule() {
    window.dispatchEvent(new Event("taskflow:update"));
}

// Load saved routine into the inputs.
dayStartInput.value = dailyRoutine.start;
dayEndInput.value = dailyRoutine.end;

// Save daily routine.
routineForm.addEventListener("submit", event => {
    event.preventDefault();

    const start = dayStartInput.value;
    const end = dayEndInput.value;

    if (!start || !end || toMinutes(start) >= toMinutes(end)) {
        routineStatus.textContent =
            "Please enter a valid daily time range.";
        return;
    }

    const startMinutes = toMinutes(start);
    const endMinutes = toMinutes(end);

    const invalidBlock = blockedTimes.some(block =>
        toMinutes(block.start) < startMinutes ||
        toMinutes(block.end) > endMinutes
    );

    if (invalidBlock) {
        routineStatus.textContent =
            "Your new routine must contain all existing fixed times.";
        return;
    }

    dailyRoutine = { start, end };

    saveRoutine();

    routineStatus.textContent =
        "Your daily routine has been saved.";

    updateSchedule();
});

// Add a fixed commitment or break.
blockedTimeForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = blockNameInput.value.trim();
    const type = blockTypeInput.value;
    const start = blockStartInput.value;
    const end = blockEndInput.value;

    if (!name || !start || !end || toMinutes(start) >= toMinutes(end)) {
        alert("Please enter valid details and times.");
        return;
    }

    if (
        toMinutes(start) < toMinutes(dailyRoutine.start) ||
        toMinutes(end) > toMinutes(dailyRoutine.end)
    ) {
        alert("This fixed time must be within your daily routine.");
        return;
    }

    const overlaps = blockedTimes.some(block =>
        toMinutes(start) < toMinutes(block.end) &&
        toMinutes(end) > toMinutes(block.start)
    );

    if (overlaps) {
        alert("This time overlaps with another fixed commitment or break.");
        return;
    }

    blockedTimes.push({
        id: Date.now() + Math.random(),
        name,
        type,
        start,
        end,
        completedDate: null,
        completedAt: null,
        resumeAt: null
    });

    saveBlocks();
    renderBlockedTimes();
    blockedTimeForm.reset();

    updateSchedule();
});

// Mark a fixed commitment as completed.
function completeBlock(id) {
    const block = blockedTimes.find(
        item => item.id === id
    );

    if (!block || isCompletedToday(block)) return;

    const now = new Date();

    const actualCompletion =
        now.getHours() * 60 + now.getMinutes();

    const plannedEnd = toMinutes(block.end);

    block.completedDate = getToday();
    block.completedAt = now.getTime();

    // Never allow remaining tasks to move earlier
    // than the commitment's planned end.
    block.resumeAt = Math.max(
        actualCompletion,
        plannedEnd
    );

    saveBlocks();
    renderBlockedTimes();
    updateSchedule();
}

// Render fixed commitments and breaks.
function renderBlockedTimes() {
    blockedTimeList.innerHTML = "";

    if (blockedTimes.length === 0) {
        blockedTimeList.textContent =
            "No fixed commitments added yet.";
        return;
    }

    [...blockedTimes]
        .sort((a, b) => a.start.localeCompare(b.start))
        .forEach(block => {
            const item = document.createElement("div");
            item.className = "simple-item";

            const info = document.createElement("div");
            info.className = "block-info";

            const title = document.createElement("strong");
            title.textContent = block.name;

            const time = document.createElement("p");
            time.textContent =
                `${block.start} – ${block.end} · ${block.type}`;

            info.append(title, time);

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const completed = isCompletedToday(block);

            const completeButton = document.createElement("button");
            completeButton.className = "complete-btn";
            completeButton.textContent = completed
                ? "✓ Completed"
                : "Mark Done";

            completeButton.disabled = completed;

            completeButton.addEventListener("click", () => {
                completeBlock(block.id);
            });

            const removeButton = document.createElement("button");
            removeButton.className = "delete-btn";
            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", () => {
                blockedTimes = blockedTimes.filter(
                    existing => existing.id !== block.id
                );

                saveBlocks();
                renderBlockedTimes();
                updateSchedule();
            });

            actions.append(completeButton, removeButton);

            item.append(info, actions);
            blockedTimeList.appendChild(item);
        });
}

export function getDailyRoutine() {
    return { ...dailyRoutine };
}

export function getBlockedTimes() {
    return blockedTimes.map(block => ({
        ...block,
        completed: isCompletedToday(block)
    }));
}

renderBlockedTimes();
