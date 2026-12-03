const { makeid, timestamp } = require("../shared/utils.js");
const drawings = require("./DrawingBullet");
const gameSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,
  worldWidth: 5000,
  worldHeight: 5000,
};
module.exports = class Game {
    constructor() {
        let gameCode = makeid(4); 
        this.id = gameCode;
        this.sockets = [];
        //this.players = {}; // k: socket.id. v: player
        this.drawingBullets = [];
        
        this.lastUpdateTime = performance.now() / 1000;
        this.running = false; // active game running
    }  

    update() {
        // Calculate time elapsed
        const now = performance.now() / 1000;
        const dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;    
    }

    addDrawBullet(socket) {
        console.log(socket);
        let drawBullet = drawings(); 
        drawBullet.id = socket.id;
        this.drawingBullets.push(drawBullet);
        this.sockets[socket.id] = socket;
    }

    removePlayer(socket) {
        //delete this.players[socket.id];
        delete this.sockets[socket.id];
    }

    //serializeGame() {
    //    return { 
    //        drawingBullets: this.drawingBullets
    //    }
    //}
}