const MovableObject = require("./MovableObject");

module.exports = class Player extends MovableObject{
    // Container class representing a client's socket, their playerData/position in scene, and movementData
    // only unique argument is socketId. To readily select the socket when we need it.
    constructor(socketId, settings, playerName, playerData, x, y) {
    super(
        playerName,
        x,
        y,
        0,
        settings.defaultSpeed
    )
    this.socketId = socketId;
    this.settings = settings;
    this.playerData = playerData;
    this.input = {
      forward: false,
      backward: false,
      turnLeft: false,
      turnRight: false,
      firing: false
    };
  }
};