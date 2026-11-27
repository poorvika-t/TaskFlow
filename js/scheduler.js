
import { getTasks, setTaskSchedule } from "./tasks.js";
import { getDailyRoutine, getBlockedTimes } from "./routine.js";

function toMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

function formatTime(minutes) {
    const safeMinutes = Math.max(0, Math.min(minutes, 1440));

    const hours = Math.floor(safeMinutes / 60);
    const mins = safeMinutes % 60;

    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function renderSchedule() {
    const scheduleList = document.getElementById("schedule-list");

    if (!scheduleList) return;

    scheduleList.innerHTML = "";

    const routine = getDailyRoutine();
    const blockedTimes = getBlockedTimes();
    const allTasks = getTasks();

    if (!routine || !routine.start || !routine.end) {
        scheduleList.innerHTML =
            "<li>Please set your daily routine first.</li>";
        return;
    }

    const routineStart = toMinutes(routine.start);
    const routineEnd = toMinutes(routine.end);

    if (routineStart >= routineEnd) {
        scheduleList.innerHTML =
            "<li>Your daily routine time is invalid.</li>";
        return;
    }

    const now = new Date();
    const today = now.toDateString();

    const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

    // Find completed tasks from today.
    const completedTaskEvents = allTasks
        .filter(task =>
            task.completed &&
            task.completedAt &&
            new Date(task.completedAt).toDateString() === today
        )
        .map(task => ({
            completedAt: task.completedAt,
            resumeAt: task.resumeAt
        }));

    // Find completed fixed commitments from today.
    const completedBlockEvents = blockedTimes
        .filter(block =>
            block.completed &&
            block.completedAt &&
            new Date(block.completedAt).toDateString() === today
        )
        .map(block => ({
            completedAt: block.completedAt,
            resumeAt: block.resumeAt
        }));

    // Combine both types of completion events.
    const completedEvents = [
        ...completedTaskEvents,
        ...completedBlockEvents
    ].sort((a, b) => b.completedAt - a.completedAt);

    // Start at the routine start.
    let schedulingStart = routineStart;

    // If something was completed today, resume from the
    // latest completion, never moving remaining tasks backwards.
    if (completedEvents.length > 0) {
        const latestEvent = completedEvents[0];

        const completionDate = new Date(
            latestEvent.completedAt
        );

        const actualCompletion =
            completionDate.getHours() * 60 +
            completionDate.getMinutes();

        const savedResumeAt = latestEvent.resumeAt;

        const resumeAt =
            Number.isFinite(savedResumeAt)
                ? savedResumeAt
                : actualCompletion;

        schedulingStart = Math.max(
            routineStart,
            actualCompletion,
            resumeAt,
            currentMinutes
        );
    }

    // Prepare fixed commitments and breaks.
    const validBlocks = blockedTimes
        .filter(block =>
            block.start &&
            block.end &&
            toMinutes(block.start) < toMinutes(block.end)
        )
        .map(block => ({
            ...block,
            startMinutes: toMinutes(block.start),
            endMinutes: toMinutes(block.end)
        }))
        .filter(block =>
            block.endMinutes > routineStart &&
            block.startMinutes < routineEnd
        )
        .sort((a, b) => a.startMinutes - b.startMinutes);

    // Get incomplete tasks.
    const incompleteTasks = allTasks.filter(
        task => !task.completed
    );

    // Clear previous schedules before calculating new ones.
    incompleteTasks.forEach(task => {
        setTaskSchedule(task.id, null, null);
    });

    // Create free-time gaps around fixed commitments.
    const gaps = [];

    let currentTime = schedulingStart;

    for (const block of validBlocks) {
        const blockStart = Math.max(
            block.startMinutes,
            routineStart
        );

        const blockEnd = Math.min(
            block.endMinutes,
            routineEnd
        );

        // Ignore commitments that have already ended.
        if (blockEnd <= currentTime) {
            continue;
        }

        // Add free time before the commitment.
        if (blockStart > currentTime) {
            gaps.push({
                start: currentTime,
                end: blockStart
            });
        }

        // Fixed commitments always retain their original times.
        currentTime = Math.max(currentTime, blockEnd);
    }

    // Add the remaining free time.
    if (currentTime < routineEnd) {
        gaps.push({
            start: currentTime,
            end: routineEnd
        });
    }

    // Schedule tasks in the order they were added.
    let taskIndex = 0;

    for (const gap of gaps) {
        let availableStart = gap.start;

        while (taskIndex < incompleteTasks.length) {
            const task = incompleteTasks[taskIndex];
            const duration = Number(task.duration);

            if (!Number.isFinite(duration) || duration <= 0) {
                taskIndex++;
                continue;
            }

            const taskEnd = availableStart + duration;

            // Try the next gap if this task doesn't fit.
            if (taskEnd > gap.end) {
                break;
            }

            setTaskSchedule(
                task.id,
                availableStart,
                taskEnd
            );

            availableStart = taskEnd;
            taskIndex++;
        }
    }

    // Prepare the display.
    const scheduleItems = [];

    // Display every fixed commitment at its original time.
    for (const block of validBlocks) {
        scheduleItems.push({
            type: "block",
            name: block.name,
            start: block.startMinutes,
            end: block.endMinutes,
            completed: block.completed
        });
    }

    // Display incomplete tasks at their newly calculated times.
    for (const task of incompleteTasks) {
        if (
            Number.isFinite(task.scheduledStart) &&
            Number.isFinite(task.scheduledEnd)
        ) {
            scheduleItems.push({
                type: "task",
                name: task.name,
                start: task.scheduledStart,
                end: task.scheduledEnd,
                completed: false
            });
        }
    }

    scheduleItems.sort((a, b) => a.start - b.start);

    if (scheduleItems.length === 0) {
        scheduleList.innerHTML =
            "<li>No tasks or commitments scheduled yet.</li>";
        return;
    }

    for (const item of scheduleItems) {
        const li = document.createElement("li");

        li.textContent =
            `${formatTime(item.start)} – ${formatTime(item.end)} | ${item.name}`;

        if (item.type === "block") {
            li.classList.add("schedule-block");

            if (item.completed) {
                li.textContent += " ✓ Completed";
            }
        } else {
            li.classList.add("schedule-task");
        }

        scheduleList.appendChild(li);
    }

    // Show tasks that could not fit.
    if (taskIndex < incompleteTasks.length) {
        const li = document.createElement("li");

        li.textContent =
            `${incompleteTasks.length - taskIndex} task(s) couldn't fit in today's available time.`;

        li.classList.add("schedule-warning");
        scheduleList.appendChild(li);
    }
}

// Listen for task and commitment changes.
window.addEventListener("taskflow:update", renderSchedule);

// Initial schedule.
renderSchedule();
