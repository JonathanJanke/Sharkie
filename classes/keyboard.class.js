class Keyboard {
    constructor() {
        ['LEFT', 'RIGHT', 'UP', 'DOWN', 'Q', 'E', 'SPACE'].forEach((key) => {
            this[key] = false;
        });
    }

    /** Releases every control, for example when the game window loses focus. */
    reset() {
        Object.keys(this).forEach((key) => {
            this[key] = false;
        });
    }
}
