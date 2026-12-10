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
        }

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
        // resolve wall collisions
        for (let wall of this.gameMap.walls) {
            if (
                Math.abs(tank.pos.y - wall.y) <=
                tank.size / 2 + wall.height / 2
            ) {
                if (
                    Math.abs(projectedPos.x - wall.x) <=
                    tank.size / 2 + wall.width / 2
                ) {
                projectedPos.x = tank.pos.x;
                }
            }
            if (
                Math.abs(tank.pos.x - wall.x) <=
                tank.size / 2 + wall.width / 2
            ) {
                if (
                Math.abs(projectedPos.y - wall.y) <=
                tank.size / 2 + wall.height / 2
                ) {
                projectedPos.y = tank.pos.y;
                }
            }
        }
        // now we actually change the player's position
        tank.pos.x = projectedPos.x;
        tank.pos.y = projectedPos.y;
        
    }
    


    startGameLoop(io, socket) { 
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
        
       const tank = new Tank(
            socket.id, // id
            0, // rotation
            // pos
            {
                x: Math.random() * this.gameMap.width, 
                y: Math.random() * this.gameMap.height, 
            },
            // moveSpeed
            120, // ik this looks like a big increase. 
        );
        this.sockets[socket.id] = socket;
        // console.log("Connected tank object");
        console.log(this.tanks[socket.id]);
        this.tanks[socket.id] = tank;
        return tank;
        
        // socket.emit("tankConnected", this.tanks[socket.id]);
        // io.to(this.id).emit("createOther", this.tanks[socket.id]);
    }

    checkTanks(io, id) { 
        for (const tank in this.tanks) {
            //console.log("This here is a tank thing: " + tank);
            if (id !== tank) {
                io.to(this.id).emit("createOther", this.tanks[tank]);
            }
        }
    } 

    // Functions regarding server-side calculations
    // note this is not accounting for walls.
    /*
        I was starting to edit this function to try to use it, then I stopped.
        the name is misleading... it's not just calculating position, it's also calculating speed too
        and the speed isn't returned by this function.
        it's also very much trying to use this.dt but I still feel dt is better off not being a property.
        My last point of conflict is that these three calculate methods were intended to take a data argument from a client response sent to server
        But I actually want to get projectedPos inside of GameRoom.update(). I want for any events pertaining to user input to merely write the user
        input in some way to server. things like projectedPos should only be calculated inside of GameRoom.update/the GameRoom's interval.
        I may remake this calculatePosition at a different point or something but for now I'm ok with not using it, since it was
        primarily called in the updateTankData event, which I know for sure I'd like to get rid of.
        Praise: I am glad this function isn't saving anything to a property, it's just doing the calculation using the constants we've stored to classes/Tank.js
     */
    calculatePosition(tank, dt) { 
        let speed =
            tank.pos.x !== 0 && tank.direction.y !== 0
                ? tank.moveSpeed / 1.33
                : tank.moveSpeed;
        
        let projectedPos = {
            x: tank.pos.x + speed * tank.direction.x * this.dt,
            y: tank.pos.y + speed * data.moveDir.y * this.dt, 
        }
        return projectedPos;
    }
    // I have the highest chance of keeping this here and using it, but I'm also gonna change
    // how and when we receive mouse data.
    calculateRotation(data) {
        let angle = -Math.atan2(data.mousePosition.x - data.pos.x, data.mousePosition.y - data.pos.y);
        return angle;
    }

    // speed isn't defined here so this function is doing nothing rn and would return undefined
    // if the client isn't providing
    /* calculateSprint(data) {

        return speed;
    } */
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