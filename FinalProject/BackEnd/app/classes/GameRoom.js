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
        // changing this.id to this.gameCode.
        let gameCode = makeid(4); 
        this.gameCode = gameCode;
        this.sockets = [];
        this.bullets = [];
        this.tanks = {};

        
        // this.lastUpdateTime = performance.now() / 1000;
        this.running = false; // active game running
    }

    // Update to calculate deltaTime
    deltaRoom() {
        const now = performance.now() / 1000;
        const dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;   
    }
    serializeGame() {
        return {
            players: this.players,
            bullets: this.bullets
        }
    }

    startGameLoop(io, socket) { 
        setInterval(() => {   
            this.deltaRoom();
            io.to(this.id).emit('state', this.tanks);  
        }, 1000 / 60);
    }




    addTank(socket) {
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

    // two events.
    checkTanks(io, id) { 
        for (const tank in this.tanks) {
            //console.log("This here is a tank thing: " + tank);
            if (id !== tank) {
                io.to(this.gameCode).emit("createOther", this.tanks[tank]);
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