class Poison extends MovableObject {
    width = 60;
    height = 80;
    offset = { top: 8, right: 10, bottom: 18, left: 10 };
    IMAGES = Array.from({ length: 8 }, (_, index) =>
        `./assets/img/4. Marcadores/Posión/Animada/${index + 1}.png`);

    /** Places an animated poison bottle. */
    constructor(x, y) {
        super();
        this.x = x;
        this.y = y;
        this.loadImg(this.IMAGES[0]);
        this.loadImgs(this.IMAGES);
    }

    /** Advances the bottle animation. */
    update(elapsed) {
        this.playAnimation(this.IMAGES, elapsed, 7);
    }
}
