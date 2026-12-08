const { makeid, timestamp } = require("../shared/utils.js");
const firstMap  = require("../maps/FirstMap.js");
const Player = require("./Player");
const gameSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,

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
        this.gameMap = firstMap;
        console.log("game map");
        console.log(firstMap);
        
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
            this.movePlayer(player, dt);

        }

        // move the bullets
        // check if any bullets have hit the wall
        // check if any bullets hit a player
        // both of these scenarios mean the bullet must disappear in the next frame.

        for (const bullet of this.bullets) {
            // should bullet be destroyed?
            bullet.update(dt);
        }

        // todo
        // - handle collisions
        //  - if a bullet has hit, drop the recipient's hp and increase score of person firing
        // - check if anyone has died.
    }

    movePlayer(player, deltaTime) {
        let speed =
            player.direction.x !== 0 && player.direction.y !== 0
                ? player.speed / 1.33
                : player.speed;
        // calculate projected pos
        let projectedPos = {
            x: player.x + (speed * deltaTime * player.direction.x),
            y: player.y + (speed * deltaTime * player.direction.y)
        }
        // resolve wall collisions
        for (let wall of this.gameMap.walls) {
            if (
                Math.abs(player.y - wall.y) <=
                player.size / 2 + wall.height / 2
            ) {
                if (
                    Math.abs(projectedPos.x - wall.x) <=
                    player.size / 2 + wall.width / 2
                ) {
                projectedPos.x = player.x;
                }
            }
            if (
                Math.abs(player.x - wall.x) <=
                player.size / 2 + wall.width / 2
            ) {
                if (
                Math.abs(projectedPos.y - wall.y) <=
                player.size / 2 + wall.height / 2
                ) {
                projectedPos.y = player.y;
                }
            }
        }
        // now we actually change the player's position
        player.x = projectedPos.x;
        player.y = projectedPos.y;
        
    }

    addPlayer(socket) {
        console.log(socket);
        this.players[socket.id] = new Player(
            socket.id,
            // random starting positions for now
            Math.random() * this.gameMap.width,
            Math.random() * this.gameMap.height,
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
            io.to(this.id).emit('gameState', this.serializeGame());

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
            bullets: this.bullets,
            map: this.gameMap,
        }
    }
}