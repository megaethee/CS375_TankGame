const MovableObject = require("./MovableObject");
const { makeid } = require("../utils.js");
const PlayerData = require("./PlayerData.js");

module.exports = class Player extends MovableObject{
    // Container class representing a client's socket, their playerData/position in scene, and movementData
    // only unique argument is socketId. To readily select the socket when we need it.
    constructor(socketId, settings, x, y) {
    let playerId = makeid(4);
    let playerName = `player_${playerId}_${Date.now()}`;
    console.log(`New player: ${playerName}`);
    super(
        playerName,
        x,
        y,
        Math.random() * 2 * Math.PI, // random dir
        settings.defaultSpeed,
    )

    this.socketId = socketId;
    
    this.settings = settings;
    this.playerData = new PlayerData(playerName);
    this.input = {
      forward: false,
      backward: false,
      turnLeft: false,
      turnRight: false,
      firing: false
    };
  }
  updatePosition(dt) {
    super(this.updatePosition(dt));
    // Update score
    // this.score += dt * Constants.SCORE_PER_SECOND;

    // Make sure the player stays in bounds
    this.x = Math.max(0, Math.min(Constants.MAP_SIZE, this.x));
    this.y = Math.max(0, Math.min(Constants.MAP_SIZE, this.y));
  }
  serializeForUpdate() {
    return {
      ...(super.serializeForUpdate()),
      direction: this.direction,
      // hp: this.hp,
    };
  }
};