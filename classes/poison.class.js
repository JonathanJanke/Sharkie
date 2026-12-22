/** Animated poison bottle that supplies enhanced attacks. */
class Poison extends MovableObject {
    width = 60;
    height = 80;
    offset = { top: 8, right: 10, bottom: 18, left: 10 };
    IMAGES = Array.from({ length: 8 }, (_, index) =>
        `./assets/img/4. Marcadores/Posión/Animada/${index + 1}.png`);

    /**
     * Places an animated poison bottle.
     * @param {number} x Horizontal position.
     * @param {number} y Vertical position.
     */
    constructor(x, y) {
        super();
        this.x = x;
        this.y = y;
        this.loadImg(this.IMAGES[0]);
        this.loadImgs(this.IMAGES);
    }

    /**
     * Advances the bottle animation.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    update(elapsed) {
        this.playAnimation(this.IMAGES, elapsed, 7);
    }
}
