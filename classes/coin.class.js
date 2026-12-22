class Coin extends MovableObject {
    width = 60;
    height = 60;
    IMAGES = Array.from({ length: 4 }, (_, index) =>
        `./assets/img/4. Marcadores/1. Coins/${index + 1}.png`);

    /** Places an animated collectible coin. */
    constructor(x, y) {
        super();
        this.x = x;
        this.y = y;
        this.loadImg(this.IMAGES[0]);
        this.loadImgs(this.IMAGES);
    }

    /** Animates the coin without moving its collision frame. */
    update(elapsed) {
        this.playAnimation(this.IMAGES, elapsed, 7);
    }
}
