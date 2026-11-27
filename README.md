
# TaskFlow – Adaptive Daily Planner

**Make time for what matters.**

TaskFlow is a smart daily planner that automatically organizes tasks around your daily routine and fixed commitments. Unlike a traditional to-do list, it adapts your schedule when activities take longer than expected, helping you stay organized without manually rearranging everything.

## ✨ Features

- **Automatic Scheduling:** Organizes tasks based on estimated durations and available time.
- **Adaptive Rescheduling:** Automatically shifts upcoming tasks when activities take longer than planned.
- **Fixed Commitments:** Add classes, appointments, breaks and other activities that remain at their scheduled times.
- **Completion Tracking:** Mark tasks and fixed commitments as completed while recording their actual completion time.
- **Voice-Based Task Entry:** Add tasks using voice input, with text entry as an alternative.
- **Daily Routine Management:** Set your daily start and end times.
- **Persistent Storage:** Saves tasks, routines and commitments using browser LocalStorage.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and layout |
| JavaScript | Scheduling logic and interactivity |
| Web Speech API | Voice-based task input |
| LocalStorage | Persistent data storage |

## ⚙️ How It Works

1. Set your daily availability.
2. Add fixed commitments such as college, classes or breaks.
3. Add tasks with their estimated durations.
4. TaskFlow automatically schedules tasks around fixed commitments.
5. Mark activities as completed when you're done.
6. If an activity takes longer than expected, TaskFlow reschedules the remaining tasks.

### Example

A task is scheduled from 11:20 AM to 11:30 AM but is completed at 11:40 AM.

TaskFlow automatically shifts the next task to begin at 11:40 AM.

Fixed commitments retain their original scheduled times.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/poorvika-t/TaskFlow.git
```

### 2. Open the project

Open the project folder in Visual Studio Code.

### 3. Run the application

Use the **Live Server** extension in VS Code to launch `index.html` in your browser.

No additional installation or build process is required.

## 📁 Project Structure

```text
TaskFlow/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── tasks.js
│   ├── routine.js
│   ├── scheduler.js
│   └── voice.js
├── assets/
└── README.md
```

## 💡 What I Learned

- JavaScript modules and code organization.
- DOM manipulation and event handling.
- LocalStorage for persistent browser data.
- Time calculations and scheduling algorithms.
- Dynamic rescheduling based on task completion.
- Browser-based speech recognition.

## 🔮 Future Improvements

- Improved multilingual voice recognition.
- Priority-based task scheduling.
- Carrying unfinished tasks across days.
- Productivity insights and statistics.

## 📸 Preview

![TaskFlow Preview](assets/taskflow-preview.jpeg)

## 👩‍💻 Author

**Poorvika T**

Second-year Computer Science and Engineering student.

[GitHub Profile](https://github.com/poorvika-t)

---

*TaskFlow – Make time for what matters.*
