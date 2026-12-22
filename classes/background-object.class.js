/** Scrolling background segment rendered as a fixed-size image layer. */
class BackgroundObject extends DrawableObject {
    width = 1002;
    height = 480;

    /**
     * Creates one exact-width background segment.
     * @param {string} imagePath Background image path.
     * @param {number} x Horizontal position.
     * @param {number} [y=0] Vertical position.
     */
    constructor(imagePath, x, y = 0) {
        super();
        this.loadImg(imagePath);
        this.x = x;
        this.y = y;
    }
}
