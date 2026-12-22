class Level {
    levelEndX = 6250;

    /** Bundles one fresh level instance for a game run. */
    constructor(enemies, backgroundObjects, coins, poisons) {
        this.enemies = enemies;
        this.backgroundObjects = backgroundObjects;
        this.coins = coins;
        this.poisons = poisons;
    }
}
