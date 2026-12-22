/** Poison bubble with increased damage against the boss. */
class EnhancedProjectile extends Projectile {
    damage = 40;

    /**
     * Creates a poisonous bubble used against the boss.
     * @param {number} x Horizontal spawn position.
     * @param {number} y Vertical spawn position.
     * @param {number} [direction=1] Travel direction, either -1 or 1.
     */
    constructor(x, y, direction = 1) {
        super(x, y, direction);
        this.loadImg('./assets/img/1.Sharkie/4.Attack/Bubble trap/Poisoned Bubble (for whale).png');
    }

    /**
     * Keeps poison bubbles visible while their image is decoding.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     * @returns {void}
     */
    draw(ctx) {
        if (this.img?.complete && this.img.naturalWidth) return super.draw(ctx);
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x + 20, this.y + 20, 20, 0, Math.PI * 2);
        ctx.fillStyle = '#61e86b';
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#d5ffd4';
        ctx.stroke();
        ctx.restore();
    }
}
