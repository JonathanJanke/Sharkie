/** Base class for animated and collidable game objects. */
class MovableObject extends DrawableObject {
    health = 100;
    lastHit = -Infinity;
    animationTime = 0;

    /**
     * Advances an image sequence at the requested frames per second.
     * @param {string[]} images Animation image paths.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {number} [fps=10] Animation frames per second.
     * @returns {void}
     */
    playAnimation(images, elapsed, fps = 10) {
        this.animationTime += elapsed;
        if (this.animationTime < 1 / fps) return;
        this.animationTime = 0;
        this.currentImg = (this.currentImg + 1) % images.length;
        this.img = this.imgCache[images[this.currentImg]];
    }

    /**
     * Checks collision against the current real image bounds.
     * @param {DrawableObject} other Collision target.
     * @returns {boolean} Whether the real bounds overlap.
     */
    isColliding(other) {
        this.getRealFrame();
        other.getRealFrame();
        return this.rX + this.rW > other.rX &&
            this.rY + this.rH > other.rY &&
            this.rX < other.rX + other.rW &&
            this.rY < other.rY + other.rH;
    }

    /**
     * Applies damage while retaining a valid health range.
     * @param {number} damage Damage to subtract.
     * @returns {void}
     */
    hit(damage) {
        this.health = Math.max(0, this.health - damage);
        this.lastHit = performance.now();
    }

    /**
     * Checks whether the hurt state is still active.
     * @returns {boolean} True during the hurt window.
     */
    isHurt() {
        return performance.now() - this.lastHit < 800;
    }

    /**
     * Checks whether this object has no health left.
     * @returns {boolean} True when health is zero.
     */
    isDead() {
        return this.health <= 0;
    }
}
