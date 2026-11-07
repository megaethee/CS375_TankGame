module.exports = class Player {
    // Container class representing Player, their socket, and data/config
  constructor(socketId, playerConfig, playerData) {
    this.socketId = socketId;
    this.playerConfig = playerConfig;
    this.playerData = playerData;
  }
};