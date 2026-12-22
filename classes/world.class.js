/** Coordinates one complete game run, including updates, collisions and drawing. */
class World {
    cameraX = 0;
    projectiles = [];
    lastShot = -Infinity;
    lastFin = -Infinity;
    lastFrame = 0;
    running = true;
    paused = false;
    finished = false;

    /**
     * Builds a fresh world without relying on page reloads.
     * @param {HTMLCanvasElement} canvas Game canvas.
     * @param {Keyboard} keyboard Shared input state.
     * @param {AudioManager} audio Shared audio manager.
     * @param {(won: boolean) => void} onFinish Completion callback.
     */
    constructor(canvas, keyboard, audio, onFinish) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.keyboard = keyboard;
        this.audio = audio;
        this.onFinish = onFinish;
        this.character = new Character();
        this.level = createLevel();
        this.character.world = this;
        this.loop = this.loop.bind(this);
        this.frameId = requestAnimationFrame(this.loop);
    }

    /**
     * Runs the update-and-render loop at any display refresh rate.
     * @param {DOMHighResTimeStamp} timestamp Frame timestamp.
     * @returns {void}
     */
    loop(timestamp) {
        if (!this.running) return;
        if (this.paused) return;
        const elapsed = Math.min((timestamp - (this.lastFrame || timestamp)) / 1000, 0.034);
        this.lastFrame = timestamp;
        this.update(elapsed);
        this.draw();
        this.frameId = requestAnimationFrame(this.loop);
    }

    /**
     * Updates all dynamic systems once per frame.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    update(elapsed) {
        this.character.update(elapsed, this.keyboard);
        this.level.enemies.forEach((enemy) => enemy.update(elapsed, this.character));
        this.level.coins.forEach((coin) => coin.update(elapsed));
        this.level.poisons.forEach((poison) => poison.update(elapsed));
        this.handleActions();
        this.updateProjectiles(elapsed);
        this.checkCollisions();
        this.checkEndState();
        this.updateCamera();
        this.updateBossCombatState();
    }

    /**
     * Checks whether a movement key is currently active.
     * @returns {boolean} True while Sharkie is moving.
     */
    keyboardIsMoving() {
        return this.keyboard.LEFT || this.keyboard.RIGHT ||
            this.keyboard.UP || this.keyboard.DOWN;
    }

    /**
     * Converts active attack controls into rate-limited actions.
     * @returns {void}
     */
    handleActions() {
        if (this.character.isDead()) return;
        if (this.keyboard.Q) this.shoot(false);
        if (this.keyboard.E) this.shoot(true);
        if (this.keyboard.SPACE) this.finAttack();
    }

    /**
     * Fires either a regular or poison bubble.
     * @param {boolean} poisoned Whether to fire a poison bubble.
     * @returns {void}
     */
    shoot(poisoned) {
        const cooldown = poisoned ? 750 : 380;
        if (performance.now() - this.lastShot < cooldown) return;
        if (poisoned && this.character.poisonCollected < 1) return;
        this.spawnProjectile(poisoned);
        this.lastShot = performance.now();
        if (poisoned) this.character.poisonCollected -= 1;
        this.character.attack('bubble');
        this.audio.effect('shoot');
    }

    /**
     * Spawns a projectile matching Sharkie's facing direction.
     * @param {boolean} poisoned Whether to create a poison bubble.
     * @returns {void}
     */
    spawnProjectile(poisoned) {
        const direction = this.character.oppositeDirection ? -1 : 1;
        const x = this.character.x + (direction > 0 ? 120 : -10);
        const ProjectileType = poisoned ? EnhancedProjectile : Projectile;
        this.projectiles.push(new ProjectileType(x, this.character.y + 66, direction));
    }

    /**
     * Performs a close-range tail attack.
     * @returns {void}
     */
    finAttack() {
        if (performance.now() - this.lastFin < 650) return;
        this.lastFin = performance.now();
        this.character.attack('fin');
        this.audio.effect('fin');
        this.level.enemies.filter((enemy) => enemy.isColliding(this.character))
            .filter((enemy) => !(enemy instanceof Boss) && !enemy.isDead())
            .forEach((enemy) => enemy.hit(40));
    }

    /**
     * Updates projectiles and resolves their first valid enemy contact.
     * @param {number} elapsed Seconds since the previous frame.
     * @returns {void}
     */
    updateProjectiles(elapsed) {
        this.projectiles.forEach((projectile) => projectile.update(elapsed));
        this.projectiles.forEach((projectile) => this.checkProjectileHit(projectile));
        this.projectiles = this.projectiles.filter((projectile) => projectile.active);
    }

    /**
     * Resolves one projectile against all living enemies.
     * @param {Projectile} projectile Projectile to test.
     * @returns {void}
     */
    checkProjectileHit(projectile) {
        if (!projectile.active) return;
        const enemy = this.level.enemies.find((target) =>
            !target.isDead() && this.canEnemyTakeDamage(target) &&
            projectile.isColliding(target));
        if (!enemy) return;
        enemy.hit(projectile.damage);
        projectile.active = false;
        this.audio.effect('hit');
    }

    /**
     * Allows boss damage only after the boss entered the visible area.
     * @param {Enemy} enemy Candidate projectile target.
     * @returns {boolean} Whether the enemy can take projectile damage.
     */
    canEnemyTakeDamage(enemy) {
        return !(enemy instanceof Boss) || enemy.engaged;
    }

    /**
     * Resolves damage and collectible collisions.
     * @returns {void}
     */
    checkCollisions() {
        if (!this.character.isDead()) this.checkEnemyDamage();
        this.level.coins = this.level.coins.filter((coin) => !this.collectCoin(coin));
        this.level.poisons = this.level.poisons.filter((poison) => !this.collectPoison(poison));
        this.level.enemies = this.level.enemies.filter((enemy) =>
            !enemy.removeAfterDeath || enemy instanceof Boss);
    }

    /**
     * Damages Sharkie at most once per hurt interval.
     * @returns {void}
     */
    checkEnemyDamage() {
        if (this.character.isHurt()) return;
        const enemy = this.level.enemies.find((target) =>
            !target.isDead() && target.isColliding(this.character));
        if (!enemy) return;
        if (enemy instanceof Boss && !enemy.canAttack()) return;
        if (enemy instanceof Boss) enemy.markAttack();
        this.character.hit(enemy.damage);
        this.audio.effect('hit');
    }

    /**
     * Collects a coin when it overlaps Sharkie.
     * @param {Coin} coin Candidate collectible.
     * @returns {boolean} Whether the coin was collected.
     */
    collectCoin(coin) {
        if (!coin.isColliding(this.character)) return false;
        this.character.collectCoin();
        this.audio.effect('collect');
        return true;
    }

    /**
     * Collects a poison bottle until ammunition is full.
     * @param {Poison} poison Candidate collectible.
     * @returns {boolean} Whether the bottle was collected.
     */
    collectPoison(poison) {
        if (!poison.isColliding(this.character) || this.character.poisonCollected >= 5) return false;
        this.character.collectPoison();
        this.audio.effect('collect');
        return true;
    }

    /**
     * Keeps Sharkie near the left third of the viewport.
     * @returns {void}
     */
    updateCamera() {
        this.cameraX = Math.max(-5580, Math.min(0, -this.character.x + 100));
    }

    /**
     * Synchronizes boss visibility with its hittable combat state.
     * @returns {void}
     */
    updateBossCombatState() {
        const boss = this.level.enemies.find((enemy) => enemy instanceof Boss);
        boss?.updateCombatState(-this.cameraX, this.canvas.width);
    }

    /**
     * Ends only once after the terminal animation is visible.
     * @returns {void}
     */
    checkEndState() {
        if (this.finished) return;
        const boss = this.level.enemies.find((enemy) => enemy instanceof Boss);
        if (this.character.isDead() && this.character.deathTime > 1.1) this.finish(false);
        else if (boss?.isDead() && boss.deathTime > 0.65) this.finish(true);
    }

    /**
     * Stops the loop and reports the result to the page controller.
     * @param {boolean} won Whether Sharkie won.
     * @returns {void}
     */
    finish(won) {
        this.finished = true;
        this.running = false;
        this.onFinish(won);
    }

    /**
     * Cancels a world when returning home or restarting.
     * @returns {void}
     */
    stop() {
        this.running = false;
        cancelAnimationFrame(this.frameId);
        this.keyboard.reset();
    }

    /**
     * Pauses gameplay while a modal is open.
     * @returns {void}
     */
    pause() {
        if (!this.running || this.finished) return;
        this.paused = true;
    }

    /**
     * Continues from the exact pre-dialog state.
     * @returns {void}
     */
    resume() {
        if (!this.running || !this.paused) return;
        this.paused = false;
        this.lastFrame = 0;
        this.frameId = requestAnimationFrame(this.loop);
    }

    /**
     * Draws the complete world and fixed HUD.
     * @returns {void}
     */
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.translate(this.cameraX, 0);
        this.level.backgroundObjects.forEach((object) => object.draw(this.ctx));
        this.level.coins.forEach((coin) => coin.draw(this.ctx));
        this.level.poisons.forEach((poison) => poison.draw(this.ctx));
        this.level.enemies.forEach((enemy) => enemy.draw(this.ctx));
        this.projectiles.forEach((projectile) => projectile.draw(this.ctx));
        this.character.draw(this.ctx);
        this.ctx.restore();
        this.drawHud();
    }

    /**
     * Draws readable health, coin and poison counters.
     * @returns {void}
     */
    drawHud() {
        this.drawBar(24, 24, 190, this.character.health / 100, '#65e37a', 'Leben');
        this.drawCounter(235, 24, `${this.character.coins}`, 'Münzen');
        this.drawCounter(335, 24, `${this.character.poisonCollected}/5`, 'Gift');
        const boss = this.level.enemies.find((enemy) => enemy instanceof Boss);
        if (boss?.engaged) this.drawBar(430, 24, 260, boss.health / 120, '#ff765c', 'Wal');
    }

    /**
     * Draws a labeled status bar.
     * @param {number} x Horizontal position.
     * @param {number} y Vertical position.
     * @param {number} width Bar width.
     * @param {number} value Normalized fill value.
     * @param {string} color Fill color.
     * @param {string} label Display label.
     * @returns {void}
     */
    drawBar(x, y, width, value, color, label) {
        this.drawHudPanel(x, y, width + 16, 52);
        this.ctx.fillStyle = '#102f3a';
        this.ctx.fillRect(x + 8, y + 27, width, 12);
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x + 8, y + 27, width * Math.max(0, value), 12);
        this.ctx.font = '14px "Luckiest Guy"';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(label, x + 8, y + 19);
    }

    /**
     * Draws a compact counter in the same HUD style.
     * @param {number} x Horizontal position.
     * @param {number} y Vertical position.
     * @param {string} value Display value.
     * @param {string} label Display label.
     * @returns {void}
     */
    drawCounter(x, y, value, label) {
        this.drawHudPanel(x, y, 84, 52);
        this.ctx.font = '13px "Luckiest Guy"';
        this.ctx.fillStyle = '#b8dce7';
        this.ctx.fillText(label, x + 8, y + 17);
        this.ctx.font = '22px "Luckiest Guy"';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(value, x + 8, y + 41);
    }

    /**
     * Draws a translucent panel behind HUD content.
     * @param {number} x Horizontal position.
     * @param {number} y Vertical position.
     * @param {number} width Panel width.
     * @param {number} height Panel height.
     * @returns {void}
     */
    drawHudPanel(x, y, width, height) {
        this.ctx.fillStyle = '#001d30bb';
        this.ctx.fillRect(x, y, width, height);
    }
}
