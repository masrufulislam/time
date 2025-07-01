document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements for the main alarm interface
    const alarmDisplay = document.getElementById('alarmDisplay'); // Display for current time when alarms are set
    const noAlarmsDisplay = document.getElementById('noAlarmsDisplay'); // Message when no alarms are set
    const displayHours = document.getElementById('displayHours'); // Hours for current time display
    const displayMinutes = document.getElementById('displayMinutes'); // Minutes for current time display
    const displaySeconds = document.getElementById('displaySeconds'); // Seconds for current time display
    const setAlarmButton = document.getElementById('setAlarmButton'); // Button to open set alarm modal
    const cancelAllAlarmsButton = document.getElementById('cancelAlarmButton'); // Button to clear all alarms
    const modeToggle = document.getElementById('modeToggle'); // Button to toggle light/dark mode
    const alarmsList = document.getElementById('alarmsList'); // UL element to display set alarms
    const alarmsListContainer = document.querySelector('.alarm-list-container'); // Container for the alarm list and its heading

    // Get DOM elements for the SET ALARM MODAL
    const setAlarmModal = document.getElementById('setAlarmModal'); // The modal for setting alarms
    const modalHoursInput = document.getElementById('modalHoursInput'); // Input for alarm hours
    const modalMinutesInput = document.getElementById('modalMinutesInput'); // Input for alarm minutes
    const modalSecondsInput = document.getElementById('modalSecondsInput'); // Input for alarm seconds (hidden by default)
    const amPmSelect = document.getElementById('amPmSelect'); // Select for AM/PM
    const snoozeMinutesInput = document.getElementById('snoozeMinutesInput'); // Input for snooze duration
    const frequencySelect = document.getElementById('frequencySelect'); // Select for alarm frequency (once, daily, etc.)
    const customDaysSection = document.getElementById('customDaysSection'); // Section for custom day checkboxes
    const customDayCheckboxes = customDaysSection.querySelectorAll('input[type="checkbox"]'); // Individual day checkboxes
    const modalSetButton = document.getElementById('modalSetButton'); // Button to confirm setting the alarm
    const setAlarmModalCloseButton = setAlarmModal.querySelector('.close-button'); // Close button for set alarm modal

    // Get DOM elements for the ALARM MESSAGE MODAL (Time to wake up!)
    const messageModal = document.getElementById('messageModal'); // The modal that pops up when an alarm rings
    const modalMessage = document.getElementById('modalMessage'); // Message text in the alarm modal
    const modalHeading = messageModal.querySelector('h2'); // Heading in the alarm modal
    const messageModalCloseButton = messageModal.querySelector('.close-button'); // Close button for alarm modal
    const snoozeButton = document.getElementById('snoozeButton'); // Snooze button in the alarm modal
    const dismissButton = document.getElementById('dismissButton'); // Dismiss button in the alarm modal

    // Alarm variables
    let alarms = []; // Array to store active alarms
    let alarmCheckInterval; // Interval ID for checking alarms every second
    let activeAlarmId = null; // Stores the ID of the alarm currently ringing

    // Sound for the alarm
    const alarmSound = new Audio('Hasn\'t Death Called You.mp3');    
    alarmSound.loop = true; // Loop the sound until dismissed/snoozed

    // Scroll sensitivity control
    const SCROLL_DEBOUNCE_TIME = 50; // Milliseconds to wait before processing another scroll event
    let lastScrollTime = 0;

    // --- Utility Functions ---

    // Function to format a number with leading zero (e.g., 5 -> "05")
    function formatTwoDigits(num) {
        return String(num).padStart(2, '0');
    }

    // --- Display Management ---

    // Function to update the main display for "No Alarms" state or current time
    function updateMainDisplayState() {
        if (alarms.length === 0) {
            noAlarmsDisplay.classList.remove('hidden'); // Show "No Alarms Set" message
            alarmDisplay.classList.add('hidden'); // Hide the digital clock display
            cancelAllAlarmsButton.classList.add('hidden'); // Hide "Cancel All Alarms" button
        } else {
            noAlarmsDisplay.classList.add('hidden'); // Hide "No Alarms Set" message
            alarmDisplay.classList.remove('hidden'); // Show the digital clock display
            cancelAllAlarmsButton.classList.remove('hidden'); // Show "Cancel All Alarms" button
            
            // Display current real-time with AM/PM
            const now = new Date();
            let currentHours = now.getHours();
            let ampm = currentHours >= 12 ? 'PM' : 'AM';
            currentHours = currentHours % 12;
            currentHours = currentHours ? currentHours : 12; // The hour '0' should be '12'

            displayHours.textContent = formatTwoDigits(currentHours);
            displayMinutes.textContent = formatTwoDigits(now.getMinutes());
            displaySeconds.textContent = formatTwoDigits(now.getSeconds()) + ` ${ampm}`; // Append AM/PM here
        }
    }

    // --- Modal Functions ---

    // Handles input changes within the SET ALARM MODAL for validation and UI updates
    function handleModalInputChange() {
        let hours = parseInt(modalHoursInput.value, 10);
        let minutes = parseInt(modalMinutesInput.value, 10);
        let seconds = parseInt(modalSecondsInput.value, 10);

        if (isNaN(hours)) hours = 0;
        if (isNaN(minutes)) minutes = 0;
        if (isNaN(seconds)) seconds = 0;

        // Ensure hours are within 1-12 for 12-hour format display
        hours = Math.max(1, Math.min(12, hours));
        minutes = Math.max(0, Math.min(59, minutes));
        seconds = Math.max(0, Math.min(59, seconds));

        modalHoursInput.value = formatTwoDigits(hours);
        modalMinutesInput.value = formatTwoDigits(minutes);
        modalSecondsInput.value = formatTwoDigits(seconds);

        // Snooze input validation: enforce minimum 1, allow clearing temporarily
        let snoozeMins = parseInt(snoozeMinutesInput.value, 10);
        if (isNaN(snoozeMins) || snoozeMins < 1) {
            if (snoozeMinutesInput.value !== '') { // Only enforce default if something was typed that became invalid
                snoozeMinutesInput.value = 5; // Default to 5 minutes snooze
            }
        }

        // Toggle custom days section visibility based on frequency selection
        if (frequencySelect.value === 'custom') {
            customDaysSection.classList.remove('hidden');
        } else {
            customDaysSection.classList.add('hidden');
        }

        // Enable Set button if a valid (non-zero) time is chosen
        // Convert to 24-hour for validation logic
        const effectiveHours = (amPmSelect.value === 'PM' && hours !== 12) ? hours + 12 : (amPmSelect.value === 'AM' && hours === 12) ? 0 : hours;
        modalSetButton.disabled = (effectiveHours === 0 && minutes === 0 && seconds === 0 && amPmSelect.value === 'AM');
    }

    // Shows the set alarm modal and pre-fills inputs
    function showSetAlarmModal() {
        const now = new Date();
        let hours = now.getHours();
        let ampm = 'AM';
        if (hours >= 12) {
            ampm = 'PM';
            if (hours > 12) hours -= 12;
        } else if (hours === 0) {
            hours = 12; // 12 AM
        }

        modalHoursInput.value = formatTwoDigits(hours);
        modalMinutesInput.value = formatTwoDigits(now.getMinutes());
        modalSecondsInput.value = formatTwoDigits(now.getSeconds());
        amPmSelect.value = ampm;
        snoozeMinutesInput.value = 5; // Default snooze
        frequencySelect.value = 'once'; // Default frequency
        customDaysSection.classList.add('hidden'); // Hide custom days initially
        customDayCheckboxes.forEach(checkbox => checkbox.checked = false); // Uncheck all custom days

        modalSetButton.disabled = false; // Enable button initially

        setAlarmModal.style.display = 'flex';
    }

    // Hides the set alarm modal
    function hideSetAlarmModal() {
        setAlarmModal.style.display = 'none';
    }

    // Shows the alarm message modal when an alarm rings
    function showAlarmMessageModal(message, alarmId) {
        modalHeading.textContent = "Alarm!";
        modalMessage.textContent = message;
        messageModal.style.display = 'flex';
        activeAlarmId = alarmId; // Store the ID of the alarm that is ringing
        alarmSound.play(); // Start playing the alarm sound
    }

    // Hides the alarm message modal and stops the alarm sound
    function hideMessageModal() {
        messageModal.style.display = 'none';
        alarmSound.pause();
        alarmSound.currentTime = 0; // Reset sound to beginning
        activeAlarmId = null; // Clear the active alarm ID
    }

    // --- Alarm Logic ---

    // Adds a new alarm based on modal input values
    function setAlarmFromModal() {
        let hours = parseInt(modalHoursInput.value, 10) || 0;
        const minutes = parseInt(modalMinutesInput.value, 10) || 0;
        const seconds = parseInt(modalSecondsInput.value, 10) || 0;
        const ampm = amPmSelect.value;
        const snoozeMinutes = parseInt(snoozeMinutesInput.value, 10) || 5;
        const frequency = frequencySelect.value;
        let customDays = [];

        // Convert to 24-hour format for internal logic
        if (ampm === 'PM' && hours !== 12) {
            hours += 12;
        } else if (ampm === 'AM' && hours === 12) {
            hours = 0; // 12 AM is 00 in 24-hour format
        }

        // Collect custom days if frequency is 'custom'
        if (frequency === 'custom') {
            customDayCheckboxes.forEach(checkbox => {
                if (checkbox.checked) {
                    customDays.push(parseInt(checkbox.value, 10));
                }
            });
            if (customDays.length === 0) {
                hideSetAlarmModal();
                // This will use the existing message modal for consistency, just for an error message.
                // Could be improved with a dedicated small error toast.
                showAlarmMessageModal("Please select at least one day for custom frequency.", "error"); 
                return;
            }
        }

        // Create new alarm object
        const alarmTime = {
            id: Date.now(), // Unique ID for the alarm
            hours: hours,
            minutes: minutes,
            seconds: seconds,
            amPm: ampm, // Store AM/PM for display conversion
            snoozeMinutes: snoozeMinutes,
            frequency: frequency,
            customDays: customDays,
            isActive: true, // Alarm is active by default
            isSnoozed: false, // Not snoozed initially
            snoozeUntil: null // Timestamp for when snooze ends
        };

        alarms.push(alarmTime); // Add to alarms array
        saveAlarms(); // Save alarms to localStorage
        renderAlarmsList(); // Update the displayed list
        hideSetAlarmModal(); // Close the modal
        updateMainDisplayState(); // Update main display (show clock if it was "No Alarms")
    }

    // Function to save alarms to localStorage
    function saveAlarms() {
        localStorage.setItem('alarms', JSON.stringify(alarms));
    }

    // Function to load alarms from localStorage on page load
    function loadAlarms() {
        const savedAlarms = localStorage.getItem('alarms');
        if (savedAlms) {
            alarms = JSON.parse(savedAlarms);
            // Ensure snoozed alarms are correctly handled on load (e.g., if snooze time passed while offline)
            const now = new Date().getTime();
            alarms.forEach(alarm => {
                if (alarm.isSnoozed && alarm.snoozeUntil < now) {
                    alarm.isSnoozed = false;
                    alarm.snoozeUntil = null;
                }
            });
            renderAlarmsList(); // Render loaded alarms
            updateMainDisplayState(); // Update display based on loaded alarms
        }
    }

    // Renders the list of active alarms in the UI
    function renderAlarmsList() {
        alarmsList.innerHTML = ''; // Clear existing list items

        const upcomingAlarmsHeading = alarmsListContainer.querySelector('h2');
        if (alarms.length === 0) {
            if (upcomingAlarmsHeading) {
                upcomingAlarmsHeading.classList.add('hidden'); // Hide heading if no alarms
            }
            const li = document.createElement('li');
            li.classList.add('no-alarms-message');
            li.textContent = "No alarms set.";
            li.style.textAlign = 'center';
            li.style.justifyContent = 'center';
            li.style.borderBottom = 'none';
            li.style.fontSize = '0.9em';
            alarmsList.appendChild(li);
        } else {
            if (upcomingAlarmsHeading) {
                upcomingAlarmsHeading.classList.remove('hidden'); // Show heading if alarms exist
            }
            // Sort alarms by time for better readability
            alarms.sort((a, b) => {
                const timeA = a.hours * 3600 + a.minutes * 60 + a.seconds;
                const timeB = b.hours * 3600 + b.minutes * 60 + b.seconds;
                return timeA - timeB;
            });

            alarms.forEach(alarm => {
                const li = document.createElement('li');
                li.dataset.id = alarm.id; // Store alarm ID on the list item

                const alarmTimeSpan = document.createElement('span');
                alarmTimeSpan.classList.add('alarm-time');

                // CORRECTED 12-HOUR FORMATTING LOGIC FOR DISPLAY
                let displayHours = alarm.hours;
                const ampm = alarm.amPm; // Use the stored amPm directly

                if (ampm === 'PM' && displayHours > 12) {
                    displayHours -= 12;
                } else if (ampm === 'AM' && displayHours === 0) {
                    displayHours = 12;
                }
                // No change needed for 12 PM (displayHours is already 12)

                alarmTimeSpan.textContent = `${formatTwoDigits(displayHours)} : ${formatTwoDigits(alarm.minutes)} : ${formatTwoDigits(alarm.seconds)} ${ampm}`;

                // Add frequency details to display
                let freqText = alarm.frequency;
                if (alarm.frequency === 'custom' && alarm.customDays.length > 0) {
                    const dayMap = ['Su', 'M', 'Tu', 'W', 'Th', 'F', 'Sa'];
                    freqText = alarm.customDays.map(day => dayMap[day]).join(', ');
                }
                alarmTimeSpan.textContent += ` (${freqText})`;

                // Add delete button for each alarm
                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.addEventListener('click', () => deleteAlarm(alarm.id));

                // Visual indication for snoozed alarms
                if (alarm.isSnoozed) {
                    alarmTimeSpan.textContent += ` (Snoozed until ${new Date(alarm.snoozeUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })})`;
                    li.style.opacity = '0.7'; // Reduce opacity for snoozed alarms
                }

                li.appendChild(alarmTimeSpan);
                li.appendChild(deleteButton);
                alarmsList.appendChild(li);
            });
        }
    }

    // Deletes an alarm from the array and updates display/storage
    function deleteAlarm(idToDelete) {
        alarms = alarms.filter(alarm => alarm.id !== idToDelete); // Remove alarm from array
        saveAlarms(); // Save updated array
        renderAlarmsList(); // Re-render the list
        // If the ringing alarm was deleted, dismiss its modal
        if (activeAlarmId === idToDelete) {
            hideMessageModal();
        }
        updateMainDisplayState(); // Update main display (e.g., show "No Alarms" if list is empty)
    }

    // Handles the snooze functionality for a ringing alarm
    function snoozeAlarm() {
        if (activeAlarmId) {
            const snoozedAlarm = alarms.find(alarm => alarm.id === activeAlarmId);
            if (snoozedAlarm) {
                const now = new Date();
                // Set snoozeUntil to current time + snooze duration
                snoozedAlarm.snoozeUntil = now.getTime() + (snoozedAlarm.snoozeMinutes * 60 * 1000);
                snoozedAlarm.isSnoozed = true;
                hideMessageModal(); // Hide the alarm modal
                saveAlarms(); // Save updated alarm state
                renderAlarmsList(); // Update list to show snoozed status
            }
        }
    }

    // Handles dismissing the alarm
    function dismissAlarm() {
        if (activeAlarmId) {
            const dismissedAlarm = alarms.find(alarm => alarm.id === activeAlarmId);
            if (dismissedAlarm) {
                // If it's a "once" alarm, delete it permanently.
                // For recurring alarms, just reset its snooze state.
                if (dismissedAlarm.frequency === 'once') {
                    deleteAlarm(activeAlarmId);
                } else {
                    dismissedAlarm.isSnoozed = false;
                    dismissedAlarm.snoozeUntil = null;
                    saveAlarms();
                    renderAlarmsList(); // Re-render to clear any snoozed status
                }
            }
            hideMessageModal(); // Hide the alarm modal
        }
    }

    // Main function to check alarms every second and trigger if conditions are met
    function checkAlarms() {
        const now = new Date();
        const currentHours = now.getHours();
        const currentMinutes = now.getMinutes();
        const currentSeconds = now.getSeconds();
        const currentDay = now.getDay(); // 0 for Sunday, 1 for Monday...

        // Update current time display if alarms are present
        if (alarms.length > 0) {
            // Update current time display with AM/PM
            let displayCurrentHours = currentHours;
            let ampm = displayCurrentHours >= 12 ? 'PM' : 'AM';
            displayCurrentHours = displayCurrentHours % 12;
            displayCurrentHours = displayCurrentHours ? displayCurrentHours : 12; // The hour '0' (midnight) should be '12'

            displayHours.textContent = formatTwoDigits(displayCurrentHours);
            displayMinutes.textContent = formatTwoDigits(currentMinutes);
            // Append AM/PM to seconds display for simplicity in current layout
            displaySeconds.textContent = formatTwoDigits(currentSeconds) + ` ${ampm}`;
        }

        alarms.forEach(alarm => {
            if (alarm.isActive) {
                // Determine if the alarm should ring today based on its frequency
                let shouldRingToday = false;
                switch (alarm.frequency) {
                    case 'once':
                        shouldRingToday = true;
                        break;
                    case 'daily':
                        shouldRingToday = true;
                        break;
                    case 'weekdays':
                        shouldRingToday = (currentDay >= 1 && currentDay <= 5);
                        break;
                    case 'weekends':
                        shouldRingToday = (currentDay === 0 || currentDay === 6);
                        break;
                    case 'custom':
                        shouldRingToday = alarm.customDays.includes(currentDay);
                        break;
                }

                // Check snooze status
                if (alarm.isSnoozed) {
                    // If snoozed, check if snooze time has passed
                    if (now.getTime() >= alarm.snoozeUntil) {
                        alarm.isSnoozed = false; // Snooze period is over
                        alarm.snoozeUntil = null;
                        saveAlarms(); // Update alarm state in storage
                        renderAlarmsList(); // Refresh list to remove snoozed indicator
                    } else {
                        // Still snoozed, skip further checks for this alarm in this iteration.
                        return; 
                    }
                }

                // If snooze just expired OR not snoozed at all, check if it's time to ring
                if (shouldRingToday &&
                    currentHours === alarm.hours &&
                    currentMinutes === alarm.minutes &&
                    currentSeconds === alarm.seconds) {

                    // Prevent multiple ringing instances for the same alarm within the same second
                    // This check is crucial for both initial ring and re-ring after snooze
                    if (activeAlarmId === alarm.id) {
                        return;
                    }

                    showAlarmMessageModal('⏰', alarm.id); // Trigger the alarm modal
                }
            }
        });
    }

    // --- Mode Toggle Functionality ---
    const setMode = (mode) => {
        document.body.classList.remove('light-mode', 'dark-mode');
        document.body.classList.add(mode);
        localStorage.setItem('theme', mode); // Save theme preference

        modeToggle.innerHTML = mode === 'light-mode' ? '☀️ Light' : '🌙 Dark'; // Update button text
    };

    // Initialize mode from localStorage or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark-mode';
    setMode(savedTheme);


    // --- Scroll Wheel Logic for Alarm Display (used to pre-set modal values) ---
    function handleDisplayScroll(event) {
        event.preventDefault(); // Prevent page scrolling

        // If an alarm is ringing, prevent scrolling display
        if (activeAlarmId) return;

        // Debounce scroll events for smoother control
        const currentTime = new Date().getTime();
        if (currentTime - lastScrollTime < SCROLL_DEBOUNCE_TIME) {
            return;
        }
        lastScrollTime = currentTime;

        // Get current values from the modal inputs (since they are the editable ones)
        let hours = parseInt(modalHoursInput.value, 10);
        let minutes = parseInt(modalMinutesInput.value, 10);
        let seconds = parseInt(modalSecondsInput.value, 10);
        let ampm = amPmSelect.value;

        let change = 0;
        if (event.deltaY < 0) {
            change = 1; // Scroll up: increase by 1
        } else if (event.deltaY > 0) {
            change = -1; // Scroll down: decrease by 1
        }

        const targetId = event.target.id;

        // Apply changes based on which part of the display was scrolled
        switch (targetId) {
            case 'displayHours':
            case 'modalHoursInput':
                hours += change;
                if (hours > 12) hours = 1;
                if (hours < 1) hours = 12;
                break;
            case 'displayMinutes':
            case 'modalMinutesInput':
                minutes += change;
                if (minutes > 59) minutes = 0;
                if (minutes < 0) minutes = 59;
                break;
            case 'displaySeconds':
            case 'modalSecondsInput':
                seconds += change;
                if (seconds > 59) seconds = 0;
                if (seconds < 0) seconds = 59;
                break;
        }

        // Update modal inputs with the new values
        modalHoursInput.value = formatTwoDigits(hours);
        modalMinutesInput.value = formatTwoDigits(minutes);
        modalSecondsInput.value = formatTwoDigits(seconds);

        // Immediately show the modal when scrolling the display, with the updated values
        showSetAlarmModal();
        handleModalInputChange(); // To re-validate and update disabled state/custom days visibility
    }


    // --- Event Listeners ---

    // Main control buttons
    setAlarmButton.addEventListener('click', showSetAlarmModal);
    cancelAllAlarmsButton.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear all alarms?")) {
            alarms = []; // Clear all alarms
            saveAlarms(); // Save empty array
            renderAlarmsList(); // Update UI
            hideMessageModal(); // In case an alarm is ringing
            updateMainDisplayState(); // Update display after clearing
        }
    });
    modeToggle.addEventListener('click', () => {
        const currentMode = document.body.classList.contains('light-mode') ? 'light-mode' : 'dark-mode';
        setMode(currentMode === 'light-mode' ? 'dark-mode' : 'light-mode');
    });

    // Click and Scroll events for display elements to open modal and pre-set values
    alarmDisplay.addEventListener('click', showSetAlarmModal);
    alarmDisplay.addEventListener('wheel', handleDisplayScroll);

    // Set Alarm Modal input change events for validation and UI updates
    modalHoursInput.addEventListener('input', handleModalInputChange);
    modalMinutesInput.addEventListener('input', handleModalInputChange);
    modalSecondsInput.addEventListener('input', handleModalInputChange);
    amPmSelect.addEventListener('change', handleModalInputChange);
    snoozeMinutesInput.addEventListener('input', handleModalInputChange);
    frequencySelect.addEventListener('change', handleModalInputChange);
    customDayCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', handleModalInputChange);
    });
    modalSetButton.addEventListener('click', setAlarmFromModal);
    setAlarmModalCloseButton.addEventListener('click', hideSetAlarmModal);

    // Alarm Message Modal button events
    messageModalCloseButton.addEventListener('click', dismissAlarm);
    snoozeButton.addEventListener('click', snoozeAlarm);
    dismissButton.addEventListener('click', dismissAlarm);

    // Initial setup on page load
    loadAlarms(); // Load alarms from local storage
    updateMainDisplayState(); // Set initial display state (No Alarms or current time)
    alarmCheckInterval = setInterval(checkAlarms, 1000); // Start checking alarms every second
});