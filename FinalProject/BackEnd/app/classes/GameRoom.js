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
        //this.players = {}; // k: socket.id. v: player
        this.bullets = [];
        this.tanks = {};
        
        //this.lastUpdateTime = performance.now() / 1000;
        this.dt = 0;
        this.running = false; // active game running
    }

    // Update to calculate deltaTime
    deltaRoom() {
        const now = performance.now() / 1000;
        this.dt = (now - this.lastUpdateTime);
        this.lastUpdateTime = now;  
    }

    startGameLoop(io, socket) { 
        setInterval(() => {   
            this.deltaRoom();
            io.to(this.id).emit('state', this.tanks);  
        }, 1000 / 60);
    }

    // Inital tank creation
    addTank(io, socket) {
        
        this.tanks[socket.id] = new Tank(
            socket.id, 
            { x: 0, y: 0 },
            0,
            { x: 300, y: 200 }, 
            2,
        );
        this.sockets[socket.id] = socket;
        console.log("Connected tank object");
        console.log(this.tanks[socket.id]);
        
        socket.emit("tankConnected", this.tanks[socket.id]);
        io.to(this.id).emit("createOther", this.tanks[socket.id]);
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
            this.tanks[data.id].moveDir.x !== 0 && this.tanks[data.id].moveDir.y !== 0
                ? data.movespeed / 1.33
                : data.movespeed;
        
        let projectedPos = {
            x: this.tanks[data.id].projPos.x + speed * this.tanks[data.id].moveDir.x * this.dt,
            y: this.tanks[data.id].projPos.y + speed * this.tanks[data.id].moveDir.y * this.dt, 
        }
        return projectedPos;
    }
    calculateRotation(data) {
        let angle = -Math.atan2(data.mousePosition.x - this.tanks[data.id].projPos.x, data.mousePosition.y - this.tanks[data.id].projPos.y);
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