document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const currentTimeDisplay = document.getElementById('currentTime');
    const currentDateDisplay = document.getElementById('currentDate');
    const timezoneNameDisplay = document.getElementById('timezoneName');
    const citySelect = document.getElementById('citySelect');
    const modeToggle = document.getElementById('modeToggle');

    const messageModal = document.getElementById('messageModal');
    const modalMessage = document.getElementById('modalMessage');
    const modalHeading = messageModal.querySelector('h2');
    const closeModalButton = messageModal.querySelector('.close-button');
    const okModalButton = document.getElementById('okButton');

    // Default to local timezone if none is stored or selected
    let currentTZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // List of common time zones
    const timeZones = [
        { name: "Local Time", identifier: Intl.DateTimeFormat().resolvedOptions().timeZone },
        { name: "London (GMT/BST)", identifier: "Europe/London" },
        { name: "Paris (CET/CEST)", identifier: "Europe/Paris" },
        { name: "Berlin (CET/CEST)", identifier: "Europe/Berlin" },
        { name: "Rome (CET/CEST)", identifier: "Europe/Rome" },
        { name: "Madrid (CET/CEST)", identifier: "Europe/Madrid" },
        { name: "Dublin (GMT/IST)", identifier: "Europe/Dublin" },
        { name: "Moscow (MSK)", identifier: "Europe/Moscow" },
        { name: "Kyiv (EET/EEST)", identifier: "Europe/Kyiv" },
        { name: "Istanbul (TRT)", identifier: "Europe/Istanbul" },

        { name: "New York (EST/EDT)", identifier: "America/New_York" },
        { name: "Los Angeles (PST/PDT)", identifier: "America/Los_Angeles" },
        { name: "Chicago (CST/CDT)", identifier: "America/Chicago" },
        { name: "Denver (MST/MDT)", identifier: "America/Denver" },
        { name: "Houston (CST/CDT)", identifier: "America/Chicago" },
        { name: "Vancouver (PST/PDT)", identifier: "America/Vancouver" },
        { name: "Toronto (EST/EDT)", identifier: "America/Toronto" },
        { name: "Mexico City (CST/CDT)", identifier: "America/Mexico_City" },
        { name: "Rio de Janeiro (BRT)", identifier: "America/Sao_Paulo" },
        { name: "Buenos Aires (ART)", identifier: "America/Argentina/Buenos_Aires" },
        { name: "Santiago (CLST/CLT)", identifier: "America/Santiago" },

        { name: "Dhaka (BST)", identifier: "Asia/Dhaka" },
        { name: "Mecca (AST)", identifier: "Asia/Riyadh" },
        { name: "Dubai (GST)", identifier: "Asia/Dubai" },
        { name: "Riyadh (AST)", identifier: "Asia/Riyadh" },
        { name: "Doha (AST)", identifier: "Asia/Qatar" },
        { name: "Jerusalem (IST/IDT)", identifier: "Asia/Jerusalem" },
        { name: "Beijing (CST)", identifier: "Asia/Shanghai" },
        { name: "Shanghai (CST)", identifier: "Asia/Shanghai" },
        { name: "Tokyo (JST)", identifier: "Asia/Tokyo" },
        { name: "Seoul (KST)", identifier: "Asia/Seoul" },
        { name: "Mumbai (IST)", identifier: "Asia/Kolkata" },
        { name: "New Delhi (IST)", identifier: "Asia/Kolkata" },
        { name: "Karachi (PKT)", identifier: "Asia/Karachi" },
        { name: "Bangkok (ICT)", identifier: "Asia/Bangkok" },
        { name: "Singapore (SGT)", identifier: "Asia/Singapore" },
        { name: "Manila (PHT)", identifier: "Asia/Manila" },
        { name: "Jakarta (WIB)", identifier: "Asia/Jakarta" },

        { name: "Sydney (AEST/AEDT)", identifier: "Australia/Sydney" },
        { name: "Melbourne (AEST/AEDT)", identifier: "Australia/Melbourne" },
        { name: "Perth (AWST)", identifier: "Australia/Perth" },
        { name: "Auckland (NZST/NZDT)", identifier: "Pacific/Auckland" },

        { name: "Cairo (EET/EEST)", identifier: "Africa/Cairo" },
        { name: "Johannesburg (SAST)", identifier: "Africa/Johannesburg" },
        { name: "Lagos (WAT)", identifier: "Africa/Lagos" },
        { name: "Nairobi (EAT)", identifier: "Africa/Nairobi" },
        { name: "Cape Town (SAST)", identifier: "Africa/Johannesburg" },
    ];

    // Sort time zones alphabetically by name
    timeZones.sort((a, b) => a.name.localeCompare(b.name));

    // Populate the select dropdown with time zones
    function populateCitySelect() {
        citySelect.innerHTML = '';
        timeZones.forEach(tz => {
            const option = document.createElement('option');
            option.value = tz.identifier;
            option.textContent = tz.name;
            if (tz.identifier === currentTZ) {
                option.selected = true;
            }
            citySelect.appendChild(option);
        });
    }

    // Function to update the clock display
    function updateClock() {
        try {
            const now = new Date();

            const optionsTime = {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
                timeZone: currentTZ
            };
            const optionsDate = {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: currentTZ
            };

            let timeString = now.toLocaleTimeString('en-US', optionsTime);
            const dateString = now.toLocaleDateString('en-US', optionsDate);

            timeString = timeString.replace(/:/g, ' : ').replace(/ ( AM| PM)/, '$1');

            currentTimeDisplay.textContent = timeString;
            currentDateDisplay.textContent = dateString;

            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: currentTZ,
                timeZoneName: 'longGeneric'
            });
            const parts = formatter.formatToParts(now);
            const timeZonePart = parts.find(part => part.type === 'timeZoneName');
            let displayTimeZoneName = timeZonePart ? timeZonePart.value : '';

            if (!displayTimeZoneName || displayTimeZoneName.includes("GMT") || displayTimeZoneName.includes("Coordinated Universal Time")) {
                const foundTZ = timeZones.find(tz => tz.identifier === currentTZ);
                displayTimeZoneName = foundTZ ? foundTZ.name : currentTZ.split('/').pop().replace(/_/g, ' ');
            }

            timezoneNameDisplay.textContent = displayTimeZoneName;

        } catch (error) {
            console.error("Error updating clock:", error);
            showMessageModal("Time Zone Error", "Could not load time for the selected time zone. Please try again.");
            currentTimeDisplay.textContent = "-- : -- : --";
            currentDateDisplay.textContent = "-- -- -- --";
            timezoneNameDisplay.textContent = "Error";
        }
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

    // Set initial mode based on local storage or default to light-mode
    const initialMode = localStorage.getItem('theme') || 'light-mode';
    setMode(initialMode);

    // Event Listeners
    citySelect.addEventListener('change', (event) => {
        currentTZ = event.target.value;
        updateClock();
    });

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

    // Initial population and clock update
    populateCitySelect();
    updateClock();
    // Update the clock every second
    setInterval(updateClock, 1000);
});