/**
 * Creates a fresh playable level.
 * @returns {Level} Newly initialized level.
 */
function createLevel() {
    return new Level(createEnemies(), createBackground(),
        createCoins(), createPoisons());
}

/**
 * Creates a balanced mix of jellyfish, pufferfish and the boss.
 * @returns {Enemy[]} Level enemies.
 */
function createEnemies() {
    return [
        new Squid(850, 130),
        new PufferFish(1450, 260),
        new Squid(2300, 230),
        new PufferFish(3050, 120),
        new Squid(3850, 200),
        new PufferFish(4550, 285),
        new Boss()
    ];
}

/**
 * Creates gap-free, repeating ocean layers.
 * @returns {BackgroundObject[]} Complete layered background.
 */
function createBackground() {
    const objects = [];
    for (let segment = 0; segment < 7; segment += 1) {
        const variant = segment % 2 === 0 ? 'D1' : 'D2';
        objects.push(...createBackgroundSegment(segment * 1000, variant));
    }
    return objects;
}

/**
 * Adds one water, reef and floor layer at the exact segment width.
 * @param {number} x Horizontal segment position.
 * @param {string} variant Light-background filename variant.
 * @returns {BackgroundObject[]} Three layers for one segment.
 */
function createBackgroundSegment(x, variant) {
    const root = './assets/img/3. Background/Layers';
    return [
        new BackgroundObject(`${root}/5. Water/${variant}.png`, x),
        new BackgroundObject(`${root}/3.Fondo 1/${variant}.png`, x),
        new BackgroundObject(`${root}/2. Floor/${variant}.png`, x)
    ];
}

/**
 * Distributes coin collectibles across the level.
 * @returns {Coin[]} Collectible coins.
 */
function createCoins() {
    return [new Coin(500, 220), new Coin(1250, 120), new Coin(2050, 290),
        new Coin(3450, 140), new Coin(4350, 250), new Coin(5100, 170)];
}

/**
 * Distributes the five poison shots needed for the boss fight.
 * @returns {Poison[]} Collectible poison bottles.
 */
function createPoisons() {
    return [new Poison(720, 260), new Poison(1800, 150), new Poison(2800, 290),
        new Poison(4100, 150), new Poison(5250, 260)];
}
