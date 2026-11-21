const { makeid, timestamp } = require("../../shared/utils.js");
const Player = require("./Player");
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
        /*while (true) {
            gameCode = makeid(4);
            if (!games.hasOwnProperty(gameCode)) {
                break;
            }
        }*/
        this.id = gameCode;
        this.sockets = [];
        this.players = {}; // k: socket.id. v: player
        this.bullets = [];
        
        this.lastUpdateTime = performance.now() / 1000;
        this.running = false; // active game running
    }
    handleInput(socket, dir) {
        if (this.players[socket.id]) {
        this.players[socket.id].setDirection(dir);
        }
    }
    



    update() {
        // Calculate time elapsed
        const now = performance.now() / 1000;
        const dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;
        for (const player of Object.values(this.players)) {
            player.update(dt);
        }

        for (const bullet of this.bullets) {
            // should bullet be destroyed?
            bullet.update(dt);
        }

        // todo
        // - handle collisions
        //  - if a bullet has hit, drop the recipient's hp and increase score of person firing
        // - check if anyone has died.
    }

    addPlayer(socket) {
        console.log(socket);
        this.players[socket.id] = new Player(
            socket.id,
            gameSettings,
            // random starting positions for now
            Math.random() * gameSettings.worldWidth,
            Math.random() * gameSettings.worldHeight,
        );
        this.sockets[socket.id] = socket;
    }

    removePlayer(socket) {
        delete this.players[socket.id];
        delete this.sockets[socket.id];
    }

    serializeGame() {
        return {
            players: this.players,
            bullets: this.bullets
        }
    }
}