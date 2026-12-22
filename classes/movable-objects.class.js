class MovableObject extends DrawableObject {
    health = 100;
    lastHit = -Infinity;
    animationTime = 0;

    /** Advances an image sequence at the requested frames per second. */
    playAnimation(images, elapsed, fps = 10) {
        this.animationTime += elapsed;
        if (this.animationTime < 1 / fps) return;
        this.animationTime = 0;
        this.currentImg = (this.currentImg + 1) % images.length;
        this.img = this.imgCache[images[this.currentImg]];
    }

    /** Checks collision against the current real image bounds. */
    isColliding(other) {
        this.getRealFrame();
        other.getRealFrame();
        return this.rX + this.rW > other.rX &&
            this.rY + this.rH > other.rY &&
            this.rX < other.rX + other.rW &&
            this.rY < other.rY + other.rH;
    }

    /** Applies damage while retaining a valid health range. */
    hit(damage) {
        this.health = Math.max(0, this.health - damage);
        this.lastHit = performance.now();
    }

    /** Returns whether the hurt state is still active. */
    isHurt() {
        return performance.now() - this.lastHit < 800;
    }

    /** Returns whether this object has no health left. */
    isDead() {
        return this.health <= 0;
    }
}
