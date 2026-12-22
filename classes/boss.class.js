/** Final whale boss with movement, attack and damage states. */
class Boss extends Enemy {
    width = 340;
    height = 400;
    x = 5650;
    y = 45;
    health = 120;
    damage = 15;
    engaged = false;
    biting = false;
    lastAttack = 0;
    offset = { top: 140, right: 30, bottom: 72, left: 42 };

    SWIM_IMGS = Array.from({ length: 13 }, (_, index) =>
        `./assets/img/2.Enemy/3 Final Enemy/2.floating/${index + 1}.png`);
    HURT_IMGS = Array.from({ length: 4 }, (_, index) =>
        `./assets/img/2.Enemy/3 Final Enemy/Hurt/${index + 1}.png`);
    ATTACK_IMGS = Array.from({ length: 6 }, (_, index) =>
        `./assets/img/2.Enemy/3 Final Enemy/Attack/${index + 1}.png`);
    DEAD_IMGS = Array.from({ length: 6 }, (_, index) => index === 5
        ? './assets/img/2.Enemy/3 Final Enemy/Dead/Mesa de trabajo 2.png'
        : `./assets/img/2.Enemy/3 Final Enemy/Dead/Mesa de trabajo 2 copia ${index + 6}.png`);

    /** Creates the final boss far enough away for a safe start. */
    constructor() {
        super();
        this.loadImg(this.SWIM_IMGS[0]);
        this.animationSets().forEach((images) => this.loadImgs(images));
    }

    /**
     * Returns every boss animation sequence.
     * @returns {string[][]} Boss animation sets.
     */
    animationSets() {
        return [this.SWIM_IMGS, this.HURT_IMGS, this.ATTACK_IMGS, this.DEAD_IMGS];
    }

    /**
     * Chases the character throughout the entire level.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {Character} character Target character.
     * @returns {void}
     */
    update(elapsed, character) {
        if (this.isDead()) return this.updateDeath(elapsed);
        this.followCharacter(elapsed, character);
        this.updateAnimation(elapsed);
    }

    /**
     * Activates combat only while the boss overlaps the visible viewport.
     * @param {number} viewportLeft Left world coordinate of the camera.
     * @param {number} viewportWidth Visible world width.
     * @returns {boolean} Whether the boss can currently take damage.
     */
    updateCombatState(viewportLeft, viewportWidth) {
        this.getRealFrame();
        this.engaged = this.rX + this.rW > viewportLeft &&
            this.rX < viewportLeft + viewportWidth;
        return this.engaged;
    }

    /**
     * Moves toward Sharkie at the boss' slower speed.
     * @param {number} elapsed Seconds since the previous frame.
     * @param {Character} character Target character.
     * @returns {void}
     */
    followCharacter(elapsed, character) {
        const horizontal = character.x - this.x;
        const vertical = character.y - this.y;
        this.oppositeDirection = horizontal > 0;
        this.x += Math.sign(horizontal) * Math.min(Math.abs(horizontal), 95 * elapsed);
        this.y += Math.sign(vertical) * Math.min(Math.abs(vertical), 45 * elapsed);
        this.y = Math.max(-20, Math.min(90, this.y));
    }

    /**
     * Selects attack, hurt and floating frames.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    updateAnimation(elapsed) {
        if (this.biting) this.playAnimation(this.ATTACK_IMGS, elapsed, 12);
        else if (this.isHurt()) this.playAnimation(this.HURT_IMGS, elapsed, 10);
        else this.playAnimation(this.SWIM_IMGS, elapsed, 8);
    }

    /**
     * Marks a short bite animation after successful contact.
     * @returns {void}
     */
    markAttack() {
        this.biting = true;
        this.lastAttack = performance.now();
    }

    /**
     * Checks whether the regular bite cooldown has elapsed.
     * @returns {boolean} Whether another bite is allowed.
     */
    canAttack() {
        this.biting = performance.now() - this.lastAttack < 450;
        return performance.now() - this.lastAttack > 1050;
    }
}
