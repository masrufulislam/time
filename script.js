document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const modeToggle = document.getElementById('modeToggle');

    // Function to set the theme mode (light or dark)
    const setMode = (mode) => {
        document.body.classList.remove('light-mode', 'dark-mode');
        document.body.classList.add(mode);
        localStorage.setItem('theme', mode); // Save the chosen theme to local storage

        // Update the button text to reflect the current mode
        if (mode === 'light-mode') {
            modeToggle.innerHTML = '☀️ Light';
        } else {
            modeToggle.innerHTML = '🌙 Dark';
        }
    };

    // Set initial mode based on local storage or default to dark-mode
    const initialMode = localStorage.getItem('theme') || 'dark-mode';
    setMode(initialMode);

    // Event Listener for the mode toggle button
    modeToggle.addEventListener('click', () => {
        // Toggle between light and dark mode
        if (document.body.classList.contains('light-mode')) {
            setMode('dark-mode');
        } else {
            setMode('light-mode');
        }
    });

    // The following modal functions are included for consistency with other apps,
    // even though this main page doesn't actively use a message modal.
    // They can be used if you decide to add alerts or confirmations later.

    // Get DOM elements for the message modal
    const messageModal = document.getElementById('messageModal');
    const modalMessage = document.getElementById('modalMessage');
    const modalHeading = messageModal.querySelector('h2');
    const closeModalButton = messageModal.querySelector('.close-button');
    const okModalButton = document.getElementById('okButton');

    // Function to show a custom modal message
    function showMessageModal(heading, message) {
        modalHeading.textContent = heading;
        modalMessage.textContent = message;
        messageModal.style.display = 'flex'; // Show the modal
    }

    // Function to hide the custom modal
    function hideMessageModal() {
        messageModal.style.display = 'none'; // Hide the modal
    }

    // Modal close listeners
    closeModalButton.addEventListener('click', hideMessageModal);
    okModalButton.addEventListener('click', hideMessageModal);

    // Close modal if user clicks outside the modal content
    window.addEventListener('click', (event) => {
        if (event.target === messageModal) {
            hideMessageModal();
        }
    });
});
