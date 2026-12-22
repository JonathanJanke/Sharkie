/** Normal bubble projectile fired by Sharkie. */
class Projectile extends MovableObject {
    width = 40;
    height = 40;
    active = true;
    damage = 20;
    speed = 470;
    offset = { top: 9, right: 9, bottom: 12, left: 9 };

    /**
     * Creates a normal bubble in Sharkie's facing direction.
     * @param {number} x Horizontal spawn position.
     * @param {number} y Vertical spawn position.
     * @param {number} [direction=1] Travel direction, either -1 or 1.
     */
    constructor(x, y, direction = 1) {
        super();
        this.direction = direction;
        this.x = x;
        this.y = y;
        this.loadImg('./assets/img/1.Sharkie/4.Attack/Bubble trap/Bubble.png');
    }

    /**
     * Moves the bubble and expires it outside the playable level.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    update(elapsed) {
        this.x += this.speed * this.direction * elapsed;
        if (this.x < 0 || this.x > 6900) this.active = false;
    }

    /**
     * Draws the bubble immediately, even before its image finishes loading.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     * @returns {void}
     */
    draw(ctx) {
        if (this.img?.complete && this.img.naturalWidth) return super.draw(ctx);
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#c9f9ff';
        ctx.globalAlpha = 0.82;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
    }
}
