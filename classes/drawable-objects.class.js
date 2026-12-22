class DrawableObject {
    x = 0;
    y = 0;
    width = 100;
    height = 100;
    img;
    imgCache = {};
    currentImg = 0;
    oppositeDirection = false;
    offset = { top: 0, right: 0, bottom: 0, left: 0 };

    /** Loads one image for immediate drawing. */
    loadImg(path) {
        this.img = new Image();
        this.img.src = path;
        return this;
    }

    /** Preloads an animation sequence. */
    loadImgs(images) {
        images.forEach((path) => {
            const img = new Image();
            img.src = path;
            this.imgCache[path] = img;
        });
    }

    /** Draws this object, mirroring it when needed. */
    draw(ctx) {
        if (!this.img?.complete || !this.img.naturalWidth) return;
        ctx.save();
        if (this.oppositeDirection) this.flipContext(ctx);
        ctx.drawImage(this.img, this.oppositeDirection ? -this.x - this.width : this.x,
            this.y, this.width, this.height);
        ctx.restore();
    }

    /** Updates the bounds used by collision checks. */
    getRealFrame() {
        this.rX = this.x + this.offset.left;
        this.rY = this.y + this.offset.top;
        this.rW = this.width - this.offset.left - this.offset.right;
        this.rH = this.height - this.offset.top - this.offset.bottom;
    }

    /** Mirrors the drawing context for left-facing objects. */
    flipContext(ctx) {
        ctx.scale(-1, 1);
    }
}
