/** Stores the active keyboard and touch control states. */
class Keyboard {
    /** Creates a fresh input state with every control released. */
    constructor() {
        ['LEFT', 'RIGHT', 'UP', 'DOWN', 'Q', 'E', 'SPACE'].forEach((key) => {
            this[key] = false;
        });
    }

    /**
     * Releases every control, for example when the game window loses focus.
     * @returns {void}
     */
    reset() {
        Object.keys(this).forEach((key) => {
            this[key] = false;
        });
    }
}
