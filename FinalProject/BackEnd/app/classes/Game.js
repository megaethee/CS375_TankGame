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
        
        // this.lastUpdateTime = Date.now();
        this.running = false; // active game running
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