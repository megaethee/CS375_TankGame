const { makeid, timestamp } = require("../shared/utils.js");
const Player = require("./Player");
const gameSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,
  worldWidth: 5000,
  worldHeight: 5000,
};
// Game knows nothing about socket.io events. server.js currently glues it to socket.io events.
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
        this.sockets = {};
        this.players = {}; // k: socket.id. v: player
        this.bullets = [];
        
        this.lastUpdateTime = null;
        this.running = false; // active game running
    }
    
    // writes the directional vector to the player state
    handleDirectionInput(socketId, dir) {
        if (this.players[socketId]) {
            this.players[socketId].direction = dir;
        }
        // player direction accessible in player.direction.x/y 
    }


    update() {
        // Calculate time elapsed
        const now = performance.now() / 1000;
        if(this.lastUpdateTime == null) {
            this.lastUpdateTime = now;
            return;
        }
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

    startGameLoop(io) {
        if (this.running) return;

        this.running = true;
        this.lastUpdateTime = performance.now() / 1000;
        this.interval = setInterval(() => {
            this.update();
            io.to(this.id).emit('gameState', game.serializeGame());

            // Blindly blast state to everyone
            // i have not put much thought into serializeGame... it might not be the best way to implement this stuff. The professor didn't love it.
            // personally I feel it can be made to work but I understand if people don't want to make something like this.
            // just know, it came from https://github.com/vzhou842/example-.io-game/blob/d8ee37fa5a4307cdf1a5e683e2b434fc5b4df9a2/src/server/game.js#L100
        }, 1000 / 60);
    }

    endGameLoop() {
        // all intervals must be cleared to prevent memory leaks.
        this.clearInterval(this.interval);
        this.running = false;
    }

    serializeGame() {
        return {
            players: this.players,
            bullets: this.bullets
        }
    }
}