const { makeid } = require("../utils.js");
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
        
        this.lastUpdateTime = Performance.now() / 1000;
        this.running = false; // active game running
    }
    handleInput(socket, dir) {
        if (this.players[socket.id]) {
        this.players[socket.id].setDirection(dir);
        }
    }

    update() {
        // Calculate time elapsed
        const now = Performance.now() / 1000;
        const dt = (now - this.lastUpdateTime) / 1000;
        this.lastUpdateTime = now;
        for (const player of Object.values(this.players)) {
            player.updatePosition(dt);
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

    addPlayer(player) {
        this.players[player.socketId] = player;
    }
    removePlayer(player) {
        delete this.players[player.socketId];
    }

    serializeGame() {
        return {
            players: this.players,
            bullets: this.bullets
        }
    }
}