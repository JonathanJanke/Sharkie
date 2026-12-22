/** Base behavior shared by normal enemies and the boss. */
class Enemy extends MovableObject {
    removeAfterDeath = false;
    deathTime = 0;
    damage = 7;
    offset = { top: 22, right: 18, bottom: 28, left: 20 };

    /**
     * Handles enemy death animation and removal.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    updateDeath(elapsed) {
        this.deathTime += elapsed;
        this.playAnimation(this.DEAD_IMGS, elapsed, 9);
        if (this.deathTime > 0.6) this.removeAfterDeath = true;
    }

    /**
     * Applies damage and starts death from its first frame.
     * @param {number} damage Damage to subtract.
     * @returns {void}
     */
    hit(damage) {
        super.hit(damage);
        if (this.isDead() && this.deathTime === 0) this.currentImg = 0;
    }

    /**
     * Gives every living enemy a visible hurt flash.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     * @returns {void}
     */
    draw(ctx) {
        ctx.save();
        if (this.isHurt() && Math.floor(performance.now() / 70) % 2 === 0) {
            ctx.globalAlpha = 0.42;
        }
        super.draw(ctx);
        ctx.restore();
    }
}

/** Jellyfish enemy with a vertical patrol route. */
class Squid extends Enemy {
    width = 100;
    height = 150;
    health = 40;
    baseY;
    phase;

    SWIM_IMGS = Array.from({ length: 4 }, (_, index) =>
        `./assets/img/2.Enemy/2 Jelly fish/Regular damage/Lila ${index + 1}.png`);
    DEAD_IMGS = Array.from({ length: 4 }, (_, index) =>
        `./assets/img/2.Enemy/2 Jelly fish/Dead/Lila/L${index + 1}.png`);

    /**
     * Creates a vertically bobbing jellyfish.
     * @param {number} x Initial horizontal position.
     * @param {number} [y=170] Initial vertical center.
     */
    constructor(x, y = 170) {
        super();
        this.x = x;
        this.y = y;
        this.baseY = y;
        this.phase = x % 6;
        this.loadImg(this.SWIM_IMGS[0]);
        this.loadImgs(this.SWIM_IMGS);
        this.loadImgs(this.DEAD_IMGS);
    }

    /**
     * Moves in a smooth vertical patrol unless defeated.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    update(elapsed) {
        if (this.isDead()) return this.updateDeath(elapsed);
        this.phase += elapsed * 1.7;
        this.y = this.baseY + Math.sin(this.phase) * 100;
        this.playAnimation(this.SWIM_IMGS, elapsed, 7);
    }
}

/** Pufferfish enemy with a horizontal patrol route. */
class PufferFish extends Enemy {
    width = 100;
    height = 100;
    health = 40;
    direction = -1;
    originX;
    offset = { top: 18, right: 14, bottom: 24, left: 14 };

    SWIM_IMGS = Array.from({ length: 5 }, (_, index) =>
        `./assets/img/2.Enemy/1.Puffer fish (3 color options)/1.Swim/1.swim${index + 1}.png`);
    DEAD_IMGS = [
        './assets/img/2.Enemy/1.Puffer fish (3 color options)/4.DIE/1.Dead 2 (can animate by going down to the floor after the Fin Slap attack).png',
        './assets/img/2.Enemy/1.Puffer fish (3 color options)/4.DIE/1.Dead 3 (can animate by going down to the floor after the Fin Slap attack).png'
    ];

    /**
     * Creates a horizontally patrolling pufferfish.
     * @param {number} x Initial horizontal position.
     * @param {number} [y=275] Initial vertical position.
     */
    constructor(x, y = 275) {
        super();
        this.x = x;
        this.y = y;
        this.originX = x;
        this.loadImg(this.SWIM_IMGS[0]);
        this.loadImgs(this.SWIM_IMGS);
        this.loadImgs(this.DEAD_IMGS);
    }

    /**
     * Patrols around its spawn point unless defeated.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    update(elapsed) {
        if (this.isDead()) return this.updateDeath(elapsed);
        this.x += 70 * this.direction * elapsed;
        if (Math.abs(this.x - this.originX) > 120) this.direction *= -1;
        this.oppositeDirection = this.direction > 0;
        this.playAnimation(this.SWIM_IMGS, elapsed, 8);
    }
}
