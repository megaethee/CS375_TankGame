const { makeid, timestamp } = require("../shared/utils.js");
const DrawingBullet = require("./DrawingBullet");
const Tank = require("./Tank");
const FirstMap = require("../maps/FirstMap.js");
const gameSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,
  worldWidth: 5000,
  worldHeight: 5000,
};
module.exports = class GameRoom {
    constructor() {
        let gameCode = makeid(4); 
        this.id = gameCode;
        this.gameMap = FirstMap;
        this.sockets = {};
        //this.players = {}; // k: socket.id. v: player
        this.bullets = [];
        this.tanks = {};
        this.lastUpdateTime = null;
        
        //this.lastUpdateTime = performance.now() / 1000;
        this.dt = 0;
        this.running = false; // active game running
        this.gameLoop = null;
    }

   

    // I'm sorry deltaRoom... if I can bring you back I will. idk if it shows but I'm always trying to make names really obvious.
    // I'd rather a wordy name with a lot of characters that says exactly what it is than anything that's even slightly indirect.
    // You'll also be able to understand why I'm doing this when you look more at .update's contents.
    // I'm actually thinking we need gameRoom.update() but we may not need Tank.update() funnily enough...
    /*
    deltaRoom() {
        // Update to calculate deltaTime
        const now = performance.now() / 1000;
        this.dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;  
    }*/


    update() {
        const now = performance.now() / 1000;
        if(this.lastUpdateTime == null) {
            this.lastUpdateTime = now;
            return;
        }
        // so like. I want delta time to be computed using lastUpdateTime everytime .update() is called
        // even if I kept deltaroom, i was gonna turn this.dt into a const most likely
        const dt = (now - this.lastUpdateTime);
        // this loop relies on this.tanks being a dict fyi
        for (const tank of Object.values(this.tanks)) {
            this.moveTank(tank, dt);

        }
        // move the bullets
        // check if any bullets have hit the wall
        // check if any bullets hit a player
        // both of these scenarios mean the bullet must disappear in the next frame.

        for (const bullet of this.bullets) {
            // should bullet be destroyed?
            bullet.update(dt);
        //     if(
        //         bullet.x < 0 ||
        //         bullet.x > this.gameMap.width ||
        //         bullet.y < 0 ||
        //         bullet.y > this.gameMap.height
        //     ) {
        //         bullet.alive = false;
        //     }
        }
        // this.bullets = this.bullet.filter((bullet) => bullet.alive);

        // todo
        // - handle collisions
        //  - if a bullet has hit, drop the recipient's hp and increase score of person firing
        // - check if anyone has died.

        // i want this to happen last... now I'm pretty sure it's still ok if  it happens earlier but.
        this.lastUpdateTime = now;
    }

    moveTank(tank, deltaTime) {
        // 
        let speed =
            tank.direction.x !== 0 && tank.direction.y !== 0
                ? tank.moveSpeed / 1.33
                : tank.moveSpeed;
        // calculate projected pos. don't save it to a field
        // because it's function-specific.
        let projectedPos = {
            x: tank.pos.x + (speed * deltaTime * tank.direction.x),
            y: tank.pos.y + (speed * deltaTime * tank.direction.y)
        }
        console.log(projectedPos);
        let projectedX = {
            x: projectedPos.x,
            y: tank.pos.y
        };
        let projectedY = {
            x: tank.pos.x,
            y: projectedPos.y
        }
        // resolve wall collisions
        for (let wall of this.gameMap.walls) {
            if(this.hasWallCollision(projectedX, wall)) {
                projectedPos.x = tank.pos.x;
            }
            if(this.hasWallCollision(projectedY, wall)) {
                projectedPos.y = tank.pos.y;
            }
        }
        // now we actually change the player's position
        tank.pos.x = projectedPos.x;
        tank.pos.y = projectedPos.y;
        
    }


    // maybe having a bunch of rectangles was actually optimal...
    // 
    // tankWidth: 40. tankHeight: 40.
    // width: 10. height: 80
    hasWallCollision(tankPos, wall) {
        return (
            tankPos.x + 40 / 2 > wall.x - wall.width / 2 &&
            tankPos.x - 40 / 2 < wall.x + wall.width / 2 &&
            tankPos.y + 40 / 2 > wall.y - wall.height / 2 &&
            tankPos.y - 40 / 2 < wall.y + wall.height / 2
        )
    }
    // the goat: https://youtu.be/l4HP5E6PXaQ?si=-5QcUBDNz1sGCi76&t=99

   

    startGameLoop(io) { 
        if (this.running) return;
        this.running = true;
        this.lastUpdateTime = performance.now() / 1000;
        this.gameLoop = setInterval(() => {   
            // this.deltaRoom();
            this.update();
            io.to(this.id).emit('gameState', this.serializeGame());  
        }, 1000 / 60); // every 15ms. update gamestate and emit a snapshot to everyone.
    }

    // Inital tank creation
    addTank(socket) {
        let pos;
        do {
            pos = {
                x: Math.random() * this.gameMap.width,
                y: Math.random() * this.gameMap.height
            }
        } while(!this.isValidSpawn(pos, 40));
        
       const tank = new Tank(
            socket.id, // id
            pos
        );
        this.sockets[socket.id] = socket;
        // console.log("Connected tank object");
        this.tanks[socket.id] = tank;
        console.log(this.tanks[socket.id]);

        return tank;
        
        // socket.emit("tankConnected", this.tanks[socket.id]);
        // io.to(this.id).emit("createOther", this.tanks[socket.id]);
    }

    // hi it's 2am and I have to report. I have tried
    // multiple aabb schemes. and this one, which assumes that x and y are 
    // in the center, causes a little gap/margin towards the edges.
    isValidSpawn(pos, size=40) {
        for (const wall of this.gameMap.walls) {
            // horizontal and vertical overlaps assessed in the top left corner of both
            // rectangles.
            const overlap = (
                Math.abs(pos.x - wall.x) <= size / 2 + wall.width / 2 &&
                Math.abs(pos.y - wall.y) <= size / 2 + wall.height / 2
            );
            if (overlap) {
                return false;
            }
            // const overlap = this.detectTankWallCollision(pos, wall); 
            if(overlap) {
                return false;
            }
        }
        return true;

    }
    handleDirectionInput(socketId, dir) {
        if (this.tanks[socketId]) {
            this.tanks[socketId].direction = dir;
        }
        // player direction accessible in player.direction.x/y 
    }

    removePlayer(socket) {
        //delete this.players[socket.id];
        delete this.sockets[socket.id];
        delete this.tanks[socket.id];
    }

    endGameLoop() {
        // all intervals must be cleared to prevent memory leaks.
        clearInterval(this.gameLoop);
        this.running = false;
    }
    serializeGame() {
        return {
            // on client, do JSON.parse(tanks)
            tanks: this.tanks,
            bullets: this.bullets,
            map: this.gameMap,
        }
    }      
}