/** Controls Sharkie's movement, attacks, damage and animations. */
class Character extends MovableObject {
    width = 200;
    height = 200;
    x = 100;
    y = 170;
    health = 100;
    coins = 0;
    poisonCollected = 0;
    speed = 260;
    idleSince = performance.now();
    attackType = '';
    attackUntil = 0;
    deathTime = 0;
    offset = { top: 58, right: 28, bottom: 32, left: 48 };

    IDLE_IMGS = Array.from({ length: 18 }, (_, index) =>
        `./assets/img/1.Sharkie/1.IDLE/${index + 1}.png`);
    SLEEP_IMGS = [
        './assets/img/1.Sharkie/2.Long_IDLE/i1.png',
        ...Array.from({ length: 13 }, (_, index) =>
            `./assets/img/1.Sharkie/2.Long_IDLE/I${index + 2}.png`)
    ];
    SWIM_IMGS = Array.from({ length: 6 }, (_, index) =>
        `./assets/img/1.Sharkie/3.Swim/${index + 1}.png`);
    HURT_IMGS = Array.from({ length: 5 }, (_, index) =>
        `./assets/img/1.Sharkie/5.Hurt/1.Poisoned/${index + 1}.png`);
    DEAD_IMGS = Array.from({ length: 12 }, (_, index) =>
        `./assets/img/1.Sharkie/6.dead/1.Poisoned/${index + 1}.png`);
    FIN_IMGS = Array.from({ length: 8 }, (_, index) =>
        `./assets/img/1.Sharkie/4.Attack/Fin slap/${index + 1}.png`);
    BUBBLE_IMGS = Array.from({ length: 8 }, (_, index) =>
        `./assets/img/1.Sharkie/4.Attack/Bubble trap/op1 (with bubble formation)/${index + 1}.png`);

    /** Creates a fresh, fully animated Sharkie. */
    constructor() {
        super();
        this.loadImg(this.IDLE_IMGS[0]);
        this.animationSets().forEach((images) => this.loadImgs(images));
        this.getRealFrame();
    }

    /**
     * Returns all animation paths that need preloading.
     * @returns {string[][]} Character animation sets.
     */
    animationSets() {
        return [this.IDLE_IMGS, this.SLEEP_IMGS, this.SWIM_IMGS, this.HURT_IMGS,
            this.DEAD_IMGS, this.FIN_IMGS, this.BUBBLE_IMGS];
    }

    /**
     * Updates movement, attack state and animation.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {Keyboard} keyboard Current control state.
     * @returns {void}
     */
    update(elapsed, keyboard) {
        if (this.isDead()) return this.updateDeath(elapsed);
        const moved = this.updateMovement(elapsed, keyboard);
        if (moved) this.idleSince = performance.now();
        this.updateAnimation(elapsed);
    }

    /**
     * Applies keyboard movement inside the level bounds.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {Keyboard} keyboard Current control state.
     * @returns {boolean} Whether Sharkie moved.
     */
    updateMovement(elapsed, keyboard) {
        let moved = false;
        if (keyboard.RIGHT) moved = this.moveHorizontal(elapsed, 1) || moved;
        if (keyboard.LEFT) moved = this.moveHorizontal(elapsed, -1) || moved;
        if (keyboard.UP) moved = this.moveVertical(elapsed, -1) || moved;
        if (keyboard.DOWN) moved = this.moveVertical(elapsed, 1) || moved;
        return moved;
    }

    /**
     * Moves horizontally and flips the sprite appropriately.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {number} direction Horizontal direction, either -1 or 1.
     * @returns {boolean} Whether the position changed.
     */
    moveHorizontal(elapsed, direction) {
        const nextX = Math.max(70, Math.min(6250, this.x + this.speed * elapsed * direction));
        this.oppositeDirection = direction < 0;
        return this.x !== (this.x = nextX);
    }

    /**
     * Moves vertically within the visible water.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {number} direction Vertical direction, either -1 or 1.
     * @returns {boolean} Whether the position changed.
     */
    moveVertical(elapsed, direction) {
        const nextY = Math.max(-35, Math.min(320, this.y + this.speed * elapsed * direction));
        return this.y !== (this.y = nextY);
    }

    /**
     * Selects hurt, attack, sleep, idle or swim animation.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    updateAnimation(elapsed) {
        const attackImages = this.attackType === 'fin' ? this.FIN_IMGS : this.BUBBLE_IMGS;
        if (this.attackUntil > performance.now()) {
            this.playAnimation(attackImages, elapsed, 16);
        } else if (this.isHurt()) {
            this.playAnimation(this.HURT_IMGS, elapsed, 12);
        } else if (performance.now() - this.idleSince > 15000) {
            this.playAnimation(this.SLEEP_IMGS, elapsed, 7);
        } else if (this.world?.keyboardIsMoving()) {
            this.playAnimation(this.SWIM_IMGS, elapsed, 12);
        } else {
            this.playAnimation(this.IDLE_IMGS, elapsed, 10);
        }
    }

    /**
     * Advances and then freezes the death animation on its final frame.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    updateDeath(elapsed) {
        this.deathTime += elapsed;
        if (this.currentImg < this.DEAD_IMGS.length - 1) {
            this.playAnimation(this.DEAD_IMGS, elapsed, 10);
        } else {
            this.img = this.imgCache[this.DEAD_IMGS.at(-1)];
        }
    }

    /**
     * Starts one of Sharkie's short attack animations.
     * @param {'bubble'|'fin'} type Attack animation to play.
     * @returns {void}
     */
    attack(type) {
        this.attackType = type;
        this.attackUntil = performance.now() + 450;
        this.idleSince = performance.now();
    }

    /**
     * Applies damage and restarts the full death animation when fatal.
     * @param {number} damage Damage to subtract.
     * @returns {void}
     */
    hit(damage) {
        super.hit(damage);
        if (this.isDead()) {
            this.currentImg = 0;
            this.deathTime = 0;
        }
    }

    /**
     * Collects a coin without changing Sharkie's health.
     * @returns {void}
     */
    collectCoin() {
        this.coins += 1;
    }

    /**
     * Collects poison ammunition up to the HUD capacity.
     * @returns {void}
     */
    collectPoison() {
        this.poisonCollected = Math.min(5, this.poisonCollected + 1);
    }
}
