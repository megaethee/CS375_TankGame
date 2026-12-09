const MovableObject = require("./MovableObject.js");
const { makeid } = require("../shared/utils.js");
const PlayerData = require("./PlayerData.js");
const PlayerConfig = require("./PlayerConfig.js")

const playerSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,
  worldWidth: 5000,
  worldHeight: 5000,
};

// class to represent players on the backend and their state.
module.exports = class Player extends MovableObject{
    // Container class representing a client's socket, their playerData/position in scene, and movementData
    // only unique argument is socketId. To readily select the socket when we need it.
    constructor(
      socketId,
      x,
      y,
      accel=100, turnRate=0, size=40
    ) {
        let playerId = makeid(4);
        let playerName = `player_${playerId}_${Date.now()}`;
        console.log(`New player: ${playerName}`);
        super(
            playerName,
            x,
            y,
            Math.random() * 2 * Math.PI, // random dir
            playerSettings.defaultSpeed,
        )

        this.socketId = socketId;
        this.turnRate = turnRate;
        this.accel = accel;
        this.size = 40
        this.settings = playerSettings;
        this.playerData = new PlayerData(playerName);
        this.playerConfig = new PlayerConfig(playerSettings);
        this.direction = {
          x: 0,
          y: 0
        }

        this.input = {
          forward: false,
          backward: false,
          turnLeft: false,
          turnRight: false,
          firing: false
        };
    }

  update(dt) {
    // 1. move using current (pre-input) step speed and direction
    this.updatePosition(dt);
    // 2. integrate velocity after updating position.
    // new velocity is old velocity + accel * dt
    // this.speed += this.accel * dt;
    // this.direction += this.turnRate * dt; 

    
    // would be place to modify score, create bullets, modify hp
    // Make sure the player stays in bounds
  //   this.x = Math.max(0, Math.min(Constants.MAP_SIZE, this.x));
  //   this.y = Math.max(0, Math.min(Constants.MAP_SIZE, this.y));
  // }
  }
  
  serializeForUpdate() {
    return {
      ...(super.serializeForUpdate()),
      direction: this.direction,
      turnRate: this.turnRate,
      accel: this.accel,
      // hp: this.hp,
    };
  }
};