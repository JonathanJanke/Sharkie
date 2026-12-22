let keyboard = new Keyboard();
let audioManager = new AudioManager();
let world;

const KEY_MAP = {
    a: 'LEFT', A: 'LEFT',
    d: 'RIGHT', D: 'RIGHT',
    w: 'UP', W: 'UP',
    s: 'DOWN', S: 'DOWN',
    q: 'Q', Q: 'Q', e: 'E', E: 'E', ' ': 'SPACE'
};

/**
 * Initializes the complete page after deferred scripts are ready.
 * @returns {void}
 */
function init() {
    bindButtons();
    bindKeyboard();
    bindTouchControls();
    bindDialogs();
    updateMuteButton();
    window.addEventListener('blur', () => keyboard.reset());
}

/**
 * Connects all static buttons to their game actions.
 * @returns {void}
 */
function bindButtons() {
    document.getElementById('start-button').addEventListener('click', startGame);
    document.getElementById('restart-button').addEventListener('click', startGame);
    document.getElementById('home-button').addEventListener('click', showHome);
    document.getElementById('help-button').addEventListener('click', openHelp);
    document.getElementById('instructions-button').addEventListener('click', openHelp);
    document.getElementById('imprint-button').addEventListener('click', openImprint);
    document.getElementById('mute-button').addEventListener('click', toggleMute);
    document.getElementById('fullscreen-button').addEventListener('click', toggleFullscreen);
}

/**
 * Starts a clean run and hides the overlay screens.
 * @returns {void}
 */
function startGame() {
    world?.stop();
    keyboard = new Keyboard();
    audioManager.start();
    document.querySelector('.game-shell').classList.add('is-playing');
    document.querySelector('.game-stage').classList.add('is-playing');
    document.querySelector('.play-layout').classList.add('is-playing');
    document.getElementById('start-screen').classList.add('is-hidden');
    document.getElementById('end-screen').classList.add('is-hidden');
    world = new World(document.getElementById('canvas'), keyboard, audioManager, endGame);
}

/**
 * Shows win or loss state without reloading the page.
 * @param {boolean} won Whether Sharkie defeated the boss.
 * @returns {void}
 */
function endGame(won) {
    audioManager.effect(won ? 'win' : 'lose');
    document.querySelector('.game-shell').classList.remove('is-playing');
    document.querySelector('.game-stage').classList.remove('is-playing');
    document.querySelector('.play-layout').classList.remove('is-playing');
    document.getElementById('end-eyebrow').textContent = won ? 'Mission erfüllt' : 'Abenteuer beendet';
    document.getElementById('end-title').textContent = won ? 'Ozean gerettet!' : 'Noch ein Versuch?';
    document.getElementById('end-message').textContent = won
        ? 'Du hast den Wal besiegt und den Ozean wieder sicher gemacht.'
        : 'Sharkie braucht eine Pause. Sammle mehr Heilung und nutze die Schwanzflosse.';
    document.getElementById('end-screen').classList.remove('is-hidden');
}

/**
 * Stops the run and returns to the landing screen.
 * @returns {void}
 */
function showHome() {
    world?.stop();
    audioManager.stopMusic();
    document.querySelector('.game-shell').classList.remove('is-playing');
    document.querySelector('.game-stage').classList.remove('is-playing');
    document.querySelector('.play-layout').classList.remove('is-playing');
    document.getElementById('end-screen').classList.add('is-hidden');
    document.getElementById('start-screen').classList.remove('is-hidden');
}

/**
 * Maps keyboard controls to the keyboard model.
 * @returns {void}
 */
function bindKeyboard() {
    document.addEventListener('keydown', (event) => setKey(event, true));
    document.addEventListener('keyup', (event) => setKey(event, false));
}

/**
 * Updates a mapped control and prevents scrolling during play.
 * @param {KeyboardEvent} event Keyboard event to process.
 * @param {boolean} pressed Whether the mapped control is pressed.
 * @returns {void}
 */
function setKey(event, pressed) {
    const control = KEY_MAP[event.key];
    if (!control || !world?.running) return;
    event.preventDefault();
    keyboard[control] = pressed;
}

/**
 * Adds press-and-hold behavior to mobile buttons.
 * @returns {void}
 */
function bindTouchControls() {
    document.querySelectorAll('[data-control]').forEach((button) => {
        const control = button.dataset.control;
        button.addEventListener('pointerdown', (event) => pressTouch(event, control));
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((eventName) =>
            button.addEventListener(eventName, () => {
                keyboard[control] = false;
            }));
    });
    document.getElementById('mobile-controls').addEventListener('contextmenu',
        (event) => event.preventDefault());
}

/**
 * Captures one mobile control until the pointer is released.
 * @param {PointerEvent} event Touch or pointer event.
 * @param {string} control Keyboard-model control name.
 * @returns {void}
 */
function pressTouch(event, control) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    keyboard[control] = true;
}

/**
 * Opens the instructions and pauses a running world.
 * @returns {void}
 */
function openHelp() {
    world?.pause();
    document.getElementById('help-dialog').showModal();
}

/**
 * Opens the project legal information page.
 * @returns {void}
 */
function openImprint() {
    world?.pause();
    document.getElementById('imprint-dialog').showModal();
}

/**
 * Enables close buttons and backdrop clicks for all dialogs.
 * @returns {void}
 */
function bindDialogs() {
    document.querySelectorAll('dialog').forEach((dialog) => {
        dialog.querySelector('[data-close-dialog]').addEventListener('click',
            () => dialog.close());
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => world?.resume());
    });
}

/**
 * Toggles global Web Audio and its persistent button state.
 * @returns {void}
 */
function toggleMute() {
    audioManager.toggleMute();
    updateMuteButton();
}

/**
 * Mirrors the mute setting in the icon and accessibility label.
 * @returns {void}
 */
function updateMuteButton() {
    const button = document.getElementById('mute-button');
    button.textContent = audioManager.muted ? '×♪' : '♪';
    button.classList.toggle('is-muted', audioManager.muted);
    button.setAttribute('aria-pressed', String(audioManager.muted));
    button.setAttribute('aria-label', audioManager.muted ? 'Ton einschalten' : 'Ton stummschalten');
}

/**
 * Toggles browser fullscreen for the complete game shell.
 * @returns {void}
 */
function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.getElementById('game-shell').requestFullscreen();
}

init();
