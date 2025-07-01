document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const minutesDisplay = document.getElementById('minutes');
    const secondsDisplay = document.getElementById('seconds');
    const millisecondsDisplay = document.getElementById('milliseconds');
    const startButton = document.getElementById('startButton');
    const lapButton = document.getElementById('lapButton');
    const resetButton = document.getElementById('resetButton');
    const modeToggle = document.getElementById('modeToggle');
    const lapsList = document.getElementById('lapsList');

    const messageModal = document.getElementById('messageModal');
    const modalMessage = document.getElementById('modalMessage');
    const modalHeading = messageModal.querySelector('h2');
    const closeModalButton = messageModal.querySelector('.close-button');
    const okModalButton = document.getElementById('okButton');

    // Stopwatch variables
    let startTime;
    let elapsedTime = 0;
    let timerInterval;
    let isRunning = false;
    let lapCounter = 0;

    // Function to format time for display
    function formatTime(time) {
        const totalMilliseconds = Math.floor(time);
        const ms = totalMilliseconds % 1000;
        const totalSeconds = Math.floor(totalMilliseconds / 1000);
        const s = totalSeconds % 60;
        const m = Math.floor(totalSeconds / 60);

        return {
            minutes: String(m).padStart(2, '0'),
            seconds: String(s).padStart(2, '0'),
            milliseconds: String(Math.floor(ms / 10)).padStart(2, '0') // Display milliseconds as two digits (00-99)
        };
    }

    // Function to update the stopwatch display
    function updateDisplay() {
        const currentTime = Date.now();
        elapsedTime = currentTime - startTime;
        const formatted = formatTime(elapsedTime);
        minutesDisplay.textContent = formatted.minutes;
        secondsDisplay.textContent = formatted.seconds;
        millisecondsDisplay.textContent = formatted.milliseconds;
    }

    // Start stopwatch
    function startStopwatch() {
        if (!isRunning) {
            startTime = Date.now() - elapsedTime; // Adjust start time if resuming
            timerInterval = setInterval(updateDisplay, 100);
            isRunning = true;
            startButton.textContent = 'Stop'; // Change button text to Stop
            lapButton.disabled = false; // Enable lap button
            resetButton.classList.add('hidden'); // Hide reset button when running
        } else {
            stopStopwatch(); // If already running, clicking startButton now stops it
        }
    }

    // Stop stopwatch
    function stopStopwatch() {
        if (isRunning) {
            clearInterval(timerInterval);
            isRunning = false;
            startButton.textContent = 'Start'; // Change button text back to Start
            lapButton.disabled = true; // Disable lap button
            resetButton.classList.remove('hidden'); // Show reset button
        }
    }

    // Record lap
    function recordLap() {
        if (isRunning) {
            lapCounter++;
            const formatted = formatTime(elapsedTime);
            const lapTime = `${formatted.minutes} : ${formatted.seconds} : ${formatted.milliseconds}`;
            const listItem = document.createElement('li');
            listItem.textContent = `Lap ${lapCounter}: ${lapTime}`;
            lapsList.appendChild(listItem);
        }
    }

    // Reset stopwatch
    function resetStopwatch() {
        clearInterval(timerInterval);
        isRunning = false;
        elapsedTime = 0;
        lapCounter = 0; // Reset lap counter
        minutesDisplay.textContent = '00';
        secondsDisplay.textContent = '00';
        millisecondsDisplay.textContent = '00';
        startButton.textContent = 'Start'; // Ensure start button text is 'Start'
        startButton.disabled = false; // Enable start button
        lapButton.disabled = true; // Disable lap button
        resetButton.classList.add('hidden'); // Hide reset button
        lapsList.innerHTML = ''; // Clear laps
    }

    // Function to show a custom modal message
    function showMessageModal(heading, message) {
        modalHeading.textContent = heading;
        modalMessage.textContent = message;
        messageModal.style.display = 'flex';
    }

    // Function to hide the custom modal
    function hideMessageModal() {
        messageModal.style.display = 'none';
    }

    // Mode toggle functionality
    const setMode = (mode) => {
        document.body.classList.remove('light-mode', 'dark-mode');
        document.body.classList.add(mode);
        localStorage.setItem('theme', mode);

        if (mode === 'light-mode') {
            modeToggle.innerHTML = '☀️ Light';
        } else {
            modeToggle.innerHTML = '🌙 Dark';
        }
    };

    const initialMode = localStorage.getItem('theme') || 'light-mode';
    setMode(initialMode);

    // Event Listeners
    startButton.addEventListener('click', startStopwatch);
    lapButton.addEventListener('click', recordLap);
    resetButton.addEventListener('click', resetStopwatch);
    modeToggle.addEventListener('click', () => {
        if (document.body.classList.contains('light-mode')) {
            setMode('dark-mode');
        } else {
            setMode('light-mode');
        }
    });

    // Modal close listeners
    closeModalButton.addEventListener('click', hideMessageModal);
    okModalButton.addEventListener('click', hideMessageModal);
    window.addEventListener('click', (event) => {
        if (event.target === messageModal) {
            hideMessageModal();
        }
    });

    // Initial button states
    lapButton.disabled = true;
});