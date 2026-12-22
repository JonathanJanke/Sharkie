/** Manages background music, effects and persistent mute state. */
class AudioManager {
    musicTimer;
    musicStep = 0;
    muted = localStorage.getItem('sharkie-muted') === 'true';

    /**
     * Unlocks Web Audio after a user gesture.
     * @returns {void}
     */
    start() {
        this.context ??= new (window.AudioContext || window.webkitAudioContext)();
        this.context.resume();
        this.startMusic();
    }

    /**
     * Starts a quiet, self-contained underwater music loop.
     * @returns {void}
     */
    startMusic() {
        this.stopMusic();
        if (this.muted) return;
        this.musicTimer = setInterval(() => this.playMusicNote(), 520);
    }

    /**
     * Stops the background music scheduler.
     * @returns {void}
     */
    stopMusic() {
        clearInterval(this.musicTimer);
        this.musicTimer = undefined;
    }

    /**
     * Plays a note from the looping background melody.
     * @returns {void}
     */
    playMusicNote() {
        const melody = [220, 261.63, 329.63, 293.66, 196, 246.94];
        this.tone(melody[this.musicStep++ % melody.length], 0.42, 'sine', 0.025);
    }

    /**
     * Plays a short game effect.
     * @param {'shoot'|'hit'|'collect'|'fin'|'win'|'lose'} name Effect name.
     * @returns {void}
     */
    effect(name) {
        const sounds = {
            shoot: [520, 0.08, 'sine'], hit: [120, 0.12, 'square'],
            collect: [740, 0.1, 'sine'], fin: [180, 0.14, 'sawtooth'],
            win: [660, 0.6, 'triangle'], lose: [90, 0.7, 'sawtooth']
        };
        const [frequency, duration, type] = sounds[name] || sounds.hit;
        this.tone(frequency, duration, type, 0.09);
    }

    /**
     * Creates and plays one oscillator tone.
     * @param {number} frequency Oscillator frequency in hertz.
     * @param {number} duration Tone duration in seconds.
     * @param {OscillatorType} type Web Audio oscillator type.
     * @param {number} volume Peak gain.
     * @returns {void}
     */
    tone(frequency, duration, type, volume) {
        if (this.muted || !this.context) return;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001,
            this.context.currentTime + duration);
        oscillator.connect(gain).connect(this.context.destination);
        oscillator.start();
        oscillator.stop(this.context.currentTime + duration);
    }

    /**
     * Toggles all audio and stores the preference.
     * @returns {boolean} The new muted state.
     */
    toggleMute() {
        this.muted = !this.muted;
        localStorage.setItem('sharkie-muted', String(this.muted));
        if (this.muted) this.stopMusic();
        else if (this.context) this.startMusic();
        return this.muted;
    }
}
