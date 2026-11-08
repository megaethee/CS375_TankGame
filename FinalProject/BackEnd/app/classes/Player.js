const MovableObject = require("./MovableObject");

module.exports = class Player extends MovableObject{
    // Container class representing a client's socket, their playerData/position in scene, and movementData
  constructor(socketId, settings, playerName, x, y) {
    super(
        socketId,
        x,
        y,
        0,
        settings.defaultSpeed
    )
    this.socketId = socketId;
    this.playerConfig = playerConfig;
    this.playerData = playerData;
  }
};