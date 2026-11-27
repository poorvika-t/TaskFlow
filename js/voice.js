
export function initVoice({ onAddTask }) {
    const voiceButton = document.getElementById("voice-button");
    const voiceStatus = document.getElementById("voice-status");

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        voiceButton.disabled = true;
        voiceStatus.textContent =
            "Voice input isn't supported in this browser. Please type instead.";
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    let listening = false;

    voiceButton.addEventListener("click", () => {
        if (listening) {
            recognition.stop();
            return;
        }

        try {
            recognition.start();
            listening = true;
            voiceButton.textContent = "Listening...";
            voiceStatus.textContent =
                "Say multiple tasks with their durations.";
        } catch {
            voiceStatus.textContent =
                "Couldn't start voice input. Please try again.";
        }
    });

    recognition.onresult = event => {
        const transcript = event.results[0][0].transcript.trim();

        voiceStatus.textContent = `Heard: "${transcript}"`;

        // Find every task-duration pair in the sentence
        const pattern =
            /([^,;]+?)\s+(\d+)\s*(minutes?|mins?|hours?|hrs?)/gi;

        const matches = [...transcript.matchAll(pattern)];

        if (matches.length === 0) {
            voiceStatus.textContent =
                "Try saying: Study 30 minutes, driving 20 minutes.";
            return;
        }

        let addedCount = 0;

        matches.forEach(match => {
            let name = match[1].trim();
            let duration = Number(match[2]);

            if (/hours?|hrs?/i.test(match[3])) {
                duration *= 60;
            }

            // Remove command words and connecting words
            name = name
                .replace(/^(add\s+)?(task\s+)?/i, "")
                .replace(/^(and|then)\s+/i, "")
                .trim();

            if (!name) return;

            onAddTask(name, duration);
            addedCount++;
        });

        if (addedCount > 0) {
            voiceStatus.textContent =
                `Added ${addedCount} task${addedCount === 1 ? "" : "s"}!`;
        } else {
            voiceStatus.textContent =
                "I couldn't identify the task names. Please try again.";
        }
    };

    recognition.onerror = event => {
        voiceStatus.textContent =
            event.error === "not-allowed"
                ? "Microphone permission was denied."
                : "Voice input failed. You can type your tasks instead.";
    };

    recognition.onend = () => {
        listening = false;
        voiceButton.textContent = "🎙 Add task by voice";
    };
}
