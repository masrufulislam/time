document.addEventListener('DOMContentLoaded', () => {
    const timerDisplay = document.getElementById('timerDisplay');
    const displayHours = document.getElementById('displayHours');
    const displayMinutes = document.getElementById('displayMinutes');
    const displaySeconds = document.getElementById('displaySeconds');

    const setTimeButton = document.getElementById('setTimeButton');
    const startButton = document.getElementById('startButton');
    const stopButton = document.getElementById('stopButton');
    const resetButton = document.getElementById('resetButton');
    const modeToggle = document.getElementById('modeToggle');

    const setTimeModal = document.getElementById('setTimeModal');
    const modalHoursInput = document.getElementById('modalHoursInput');
    const modalMinutesInput = document.getElementById('modalMinutesInput');
    const modalSecondsInput = document.getElementById('modalSecondsInput');
    const modalSetButton = document.getElementById('modalSetButton');
    const setTimeModalCloseButton = setTimeModal.querySelector('.close-button');

    const messageModal = document.getElementById('messageModal');
    const modalMessage = document.getElementById('modalMessage');
    const modalHeading = messageModal.querySelector('h2');
    const messageModalCloseButton = messageModal.querySelector('.close-button');
    const okModalButton = document.getElementById('okButton');

    let totalSeconds = 0;
    let timerInterval;
    let isRunning = false;
    let initialSetTime = 0;

    const SCROLL_DEBOUNCE_TIME = 50;
    let lastScrollTime = 0;

    const timerSound = new Audio('Time\'s up.mp3');

    function formatTime(seconds) {
        const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
        const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
        const s = String(seconds % 60).padStart(2, '0');

        displayHours.textContent = h;
        displayMinutes.textContent = m;
        displaySeconds.textContent = s;

        return `${h} : ${m} : ${s}`;
    }

    function updateDisplay() {
        formatTime(totalSeconds);
    }

    function handleModalInputChange() {
        let hours = parseInt(modalHoursInput.value, 10);
        let minutes = parseInt(modalMinutesInput.value, 10);
        let seconds = parseInt(modalSecondsInput.value, 10);

        if (isNaN(hours) || hours < 0) hours = 0;
        if (isNaN(minutes) || minutes < 0) minutes = 0;
        if (isNaN(seconds) || seconds < 0) seconds = 0;

        minutes = Math.min(59, minutes);
        seconds = Math.min(59, seconds);
        hours = Math.max(0, hours);

        modalHoursInput.value = String(hours).padStart(2, '0');
        modalMinutesInput.value = String(minutes).padStart(2, '0');
        modalSecondsInput.value = String(seconds).padStart(2, '0');

        const tempTotalSeconds = (hours * 3600) + (minutes * 60) + seconds;
        modalSetButton.disabled = tempTotalSeconds <= 0;
    }

    function setTimerFromModal() {
        const hours = parseInt(modalHoursInput.value, 10) || 0;
        const minutes = parseInt(modalMinutesInput.value, 10) || 0;
        const seconds = parseInt(modalSecondsInput.value, 10) || 0;

        const newTotalSeconds = (hours * 3600) + (minutes * 60) + seconds;

        if (newTotalSeconds <= 0) {
            hideSetTimeModal();
            showMessageModal("No Time Set", "Timer must be set to a non-zero duration.");
            return;
        }

        totalSeconds = newTotalSeconds;
        initialSetTime = newTotalSeconds;
        updateDisplay();

        hideSetTimeModal();

        startButton.classList.remove('hidden');
        startButton.disabled = false;
        setTimeButton.classList.add('hidden');
        stopButton.classList.add('hidden');
        resetButton.classList.add('hidden');
        startButton.textContent = "Start";
    }

    function startTimer() {
        if (totalSeconds <= 0) {
            showMessageModal("No Time Set", "Please set timer duration first.");
            startButton.disabled = true;
            return;
        }

        if (isRunning) return;

        isRunning = true;
        startButton.classList.add('hidden');
        stopButton.classList.remove('hidden');
        resetButton.classList.add('hidden');
        setTimeButton.classList.add('hidden');

        timerInterval = setInterval(() => {
            totalSeconds--;
            updateDisplay();

            if (totalSeconds <= 0) {
                clearInterval(timerInterval);
                isRunning = false;
                timerSound.play();
                showMessageModal("Time's Up!", "⏳");
                stopButton.classList.add('hidden');
                resetButton.classList.remove('hidden');
                startButton.classList.remove('hidden');
                startButton.textContent = "Start";
                startButton.disabled = true;
            }
        }, 1000);
    }

    function stopTimer() {
        if (!isRunning) return;

        clearInterval(timerInterval);
        isRunning = false;
        startButton.textContent = "Resume";
        startButton.classList.remove('hidden');
        stopButton.classList.add('hidden');
        resetButton.classList.remove('hidden');
        startButton.disabled = false;
        setTimeButton.classList.add('hidden');
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        totalSeconds = 0;
        initialSetTime = 0;
        if (initialSetTime === 0) {
            totalSeconds = 0;
            startButton.disabled = true;
            setTimeButton.classList.remove('hidden');
            startButton.classList.add('hidden');
            resetButton.classList.add('hidden');
        } else {
            startButton.textContent = "Start";
            startButton.classList.remove('hidden');
            startButton.disabled = false;
            setTimeButton.classList.add('hidden');
            resetButton.classList.add('hidden');
        }
        updateDisplay();

        stopButton.classList.add('hidden');
        timerSound.pause();
        timerSound.currentTime = 0;
    }

    function showSetTimeModal() {
        const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const s = String(totalSeconds % 60).padStart(2, '0');
        modalHoursInput.value = h;
        modalMinutesInput.value = m;
        modalSecondsInput.value = s;

        modalSetButton.disabled = totalSeconds <= 0;

        setTimeModal.style.display = 'flex';
    }

    function hideSetTimeModal() {
        setTimeModal.style.display = 'none';
    }

    function showMessageModal(heading, message) {
        modalHeading.textContent = heading;
        modalMessage.textContent = message;
        messageModal.style.display = 'flex';
    }

    function hideMessageModal() {
        modalMessage.textContent = '';
        modalHeading.textContent = '';
        messageModal.style.display = 'none';
        timerSound.pause();
        timerSound.currentTime = 0;
    }

    // Mode toggle functionality
    const setMode = (mode) => {
        document.body.classList.remove('light-mode', 'dark-mode');
        document.body.classList.add(mode);
        localStorage.setItem('theme', mode);

        modeToggle.innerHTML = mode === 'light-mode' ? '☀️ Light' : '🌙 Dark';
    };

    setMode('dark-mode');

    // Scroll Wheel Logic for Timer Display
    function handleDisplayScroll(event) {
        event.preventDefault();

        if (isRunning) return;

        const currentTime = new Date().getTime();
        if (currentTime - lastScrollTime < SCROLL_DEBOUNCE_TIME) {
            return;
        }
        lastScrollTime = currentTime;

        const targetId = event.target.id;
        let change = 0;

        if (event.deltaY < 0) {
            change = 1;
        } else if (event.deltaY > 0) {
            change = -1;
        }

        let currentHours = Math.floor(totalSeconds / 3600);
        let currentMinutes = Math.floor((totalSeconds % 3600) / 60);
        let currentSeconds = totalSeconds % 60;

        switch (targetId) {
            case 'displayHours':
                currentHours = Math.max(0, currentHours + change);
                break;
            case 'displayMinutes':
                currentMinutes += change;
                if (currentMinutes > 59) currentMinutes = 0;
                if (currentMinutes < 0) currentMinutes = 59;
                break;
            case 'displaySeconds':
                currentSeconds += change;
                if (currentSeconds > 59) currentSeconds = 0;
                if (currentSeconds < 0) currentSeconds = 59;
                break;
        }

        totalSeconds = (currentHours * 3600) + (currentMinutes * 60) + currentSeconds;
        initialSetTime = totalSeconds;
        updateDisplay();

        if (totalSeconds > 0) {
            startButton.classList.remove('hidden');
            startButton.disabled = false;
            setTimeButton.classList.add('hidden');
        } else {
            startButton.classList.add('hidden');
            startButton.disabled = true;
            setTimeButton.classList.remove('hidden');
        }
        stopButton.classList.add('hidden');
        resetButton.classList.add('hidden');
        startButton.textContent = "Start";
    }

    // Event Listeners
    setTimeButton.addEventListener('click', showSetTimeModal);
    startButton.addEventListener('click', startTimer);
    stopButton.addEventListener('click', stopTimer);
    resetButton.addEventListener('click', resetTimer);
    modeToggle.addEventListener('click', () => {
        const currentMode = document.body.classList.contains('light-mode') ? 'light-mode' : 'dark-mode';
        setMode(currentMode === 'light-mode' ? 'dark-mode' : 'light-mode');
    });

    displayHours.addEventListener('click', showSetTimeModal);
    displayMinutes.addEventListener('click', showSetTimeModal);
    displaySeconds.addEventListener('click', showSetTimeModal);

    displayHours.addEventListener('wheel', handleDisplayScroll);
    displayMinutes.addEventListener('wheel', handleDisplayScroll);
    displaySeconds.addEventListener('wheel', handleDisplayScroll);

    modalHoursInput.addEventListener('input', handleModalInputChange);
    modalMinutesInput.addEventListener('input', handleModalInputChange);
    modalSecondsInput.addEventListener('input', handleModalInputChange);
    modalSetButton.addEventListener('click', setTimerFromModal);
    setTimeModalCloseButton.addEventListener('click', hideSetTimeModal);

    messageModalCloseButton.addEventListener('click', hideMessageModal);
    okModalButton.addEventListener('click', hideMessageModal);

    updateDisplay();
    startButton.disabled = true;
    setTimeButton.classList.remove('hidden');
    startButton.classList.add('hidden');
    stopButton.classList.add('hidden');
    resetButton.classList.add('hidden');
});