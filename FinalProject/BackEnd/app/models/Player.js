const MovableObject = require("./MovableObject.js");
const { makeid } = require("../shared/utils.js");
const PlayerData = require("./PlayerData.js");
const PlayerConfig = require("./PlayerConfig.js")

const playerSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,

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
        
        // considering removing these.
        this.turnRate = turnRate;
        this.accel = accel;
        this.size = 40
        this.settings = playerSettings;
        this.playerData = new PlayerData(playerName);
        this.playerConfig = new PlayerConfig(playerSettings);
        
        // player input state
        // this.input = {
        //   up: false,
        //   down: false,
        //   left: false,
        //   right: false,
        //   firing: false
        // };
        // instead of storing player inputs, we could store the directional input vector.
        // directional input vector. 
        this.direction = {
          x: 0,
          y: 0
        }
    }

  // now this is unused? surprising. On one hand, movement is a gamephysics question. on another hand, movement of the player character
  // is obviously a question relating to none other than the player. So it can go either way.
  // notice this is no longer updating any state at all.
  update(dt) {
    let speed =
      this.direction.x !== 0 && this.direction.y !== 0
        ? this.speed / 1.33
        : this.speed;
    return {
      x: this.x + this.direction.x * speed * dt,
      y: this.y + this.direction.y * speed * dt
    }
    // compute the directional input vectors
    // let moveX = 0; moveY = 0;
    // if (this.input.up) moveY += 1;
    // if (this.input.down) moveY -= 1;
    // if (this.input.left) moveX -= 1;
    // if (this.input.right) moveX += 1;
    // now move the player 

    // 2. integrate velocity after updating position.
    // new velocity is old velocity + accel * dt
    // this.speed += this.accel * dt;
    // this.direction += this.turnRate * dt; 

    
    // would be place to modify score, create bullets, modify hp
    // Make sure the player stays in bounds
    // this.x = Math.max(0, Math.min(Constants.MAP_SIZE, this.x));
    // this.y = Math.max(0, Math.min(Constants.MAP_SIZE, this.y));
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