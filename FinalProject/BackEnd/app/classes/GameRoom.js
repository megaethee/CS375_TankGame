const { makeid, timestamp } = require("../shared/utils.js");
const DrawingBullet = require("./DrawingBullet");
const Tank = require("./Tank");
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
        this.sockets = [];
        this.bullets = [];
        this.tanks = {};
        
<<<<<<< HEAD
        //this.lastUpdateTime = performance.now() / 1000;
        this.dt = 0;
=======
        
        // this.lastUpdateTime = performance.now() / 1000;
>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)
        this.running = false; // active game running
    }

    // Update to calculate deltaTime
    deltaRoom() {
        const now = performance.now() / 1000;
<<<<<<< HEAD
        this.dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;  
=======
        const dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;   
>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)
    }

    startGameLoop(io, socket) { 
        setInterval(() => {   
            this.deltaRoom();
            io.to(this.id).emit('state', this.tanks);  
        }, 1000 / 60);
    }

<<<<<<< HEAD
    // Inital tank creation
    addTank(io, socket) {
        
=======
    addTank(socket) {        
>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)
        this.tanks[socket.id] = new Tank(
            socket.id, 
            0,
            { x: 0, y: 0 },
            { x: 300, y: 200 },
            2,
        );
        this.sockets[socket.id] = socket;
        return this.tanks[socket.id];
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
    calculatePosition(data) { 
        let speed =
            data.moveDir.x !== 0 && data.moveDir.y !== 0
                ? data.movespeed / 1.33
                : data.movespeed;
        
        let projectedPos = {
            x: data.pos.x + speed * data.moveDir.x * this.dt,
            y: data.pos.y + speed * data.moveDir.y * this.dt, 
        }
        return projectedPos;
    }
    calculateRotation(data) {
        let angle = -Math.atan2(data.mousePosition.x - data.pos.x, data.mousePosition.y - data.pos.y);
        return angle;
    }
    calculateSprint(data) {

        return speed;
    }

    removePlayer(socket) {
        //delete this.players[socket.id];
        delete this.sockets[socket.id];
        delete this.tanks[socket.id];
    }      
}