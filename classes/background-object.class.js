class BackgroundObject extends DrawableObject {
    width = 1000;
    height = 480;

    /** Creates one exact-width background segment. */
    constructor(imagePath, x, y = 0) {
        super();
        this.loadImg(imagePath);
        this.x = x;
        this.y = y;
    }
}
