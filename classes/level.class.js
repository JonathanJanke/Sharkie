/** Contains all persistent objects belonging to one game run. */
class Level {
    levelEndX = 6250;

    /**
     * Bundles one fresh level instance for a game run.
     * @param {Enemy[]} enemies Active level enemies.
     * @param {BackgroundObject[]} backgroundObjects Layered scenery.
     * @param {Coin[]} coins Collectible coins.
     * @param {Poison[]} poisons Collectible poison bottles.
     */
    constructor(enemies, backgroundObjects, coins, poisons) {
        this.enemies = enemies;
        this.backgroundObjects = backgroundObjects;
        this.coins = coins;
        this.poisons = poisons;
    }
}
