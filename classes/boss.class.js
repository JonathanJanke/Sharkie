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

    /** Returns every boss animation sequence. */
    animationSets() {
        return [this.SWIM_IMGS, this.HURT_IMGS, this.ATTACK_IMGS, this.DEAD_IMGS];
    }

    /** Chases the character throughout the entire level. */
    update(elapsed, character) {
        if (this.isDead()) return this.updateDeath(elapsed);
        this.engaged = true;
        this.followCharacter(elapsed, character);
        this.updateAnimation(elapsed);
    }

    /** Moves toward Sharkie at the boss' slower speed. */
    followCharacter(elapsed, character) {
        const horizontal = character.x - this.x;
        const vertical = character.y - this.y;
        this.oppositeDirection = horizontal > 0;
        this.x += Math.sign(horizontal) * Math.min(Math.abs(horizontal), 95 * elapsed);
        this.y += Math.sign(vertical) * Math.min(Math.abs(vertical), 45 * elapsed);
        this.y = Math.max(-20, Math.min(90, this.y));
    }

    /** Selects attack, hurt and floating frames. */
    updateAnimation(elapsed) {
        if (this.biting) this.playAnimation(this.ATTACK_IMGS, elapsed, 12);
        else if (this.isHurt()) this.playAnimation(this.HURT_IMGS, elapsed, 10);
        else this.playAnimation(this.SWIM_IMGS, elapsed, 8);
    }

    /** Marks a short bite animation after successful contact. */
    markAttack() {
        this.biting = true;
        this.lastAttack = performance.now();
    }

    /** Returns whether the regular bite cooldown has elapsed. */
    canAttack() {
        this.biting = performance.now() - this.lastAttack < 450;
        return performance.now() - this.lastAttack > 1050;
    }
}
