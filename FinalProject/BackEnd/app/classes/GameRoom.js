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
        this.tanks = [];
        
        this.lastUpdateTime = performance.now() / 1000;
        this.running = false; // active game running
    }  

    update(io) {
        setInterval(() => { 
        if (gameCode && data !== null)
            io.to(gameCode).emit('state', this.tanks(data.id));  

        // Blindly blast state to everyone
        //io.emit('updatePlayers', this.serializeGame());
    }, 1000 / 60);
    }

    addDrawBullet(socket) {
        console.log(socket);
        this.drawingBullets[socket.id] = new DrawingBullet(
            socket.id,
            1,
            1, 
        );
        this.sockets[socket.id] = socket;
    }

    addTank(io, socket) {
        
        this.tanks[socket.id] = new Tank(
            socket.id,
            0,
            0, 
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

    removePlayer(socket) {
        //delete this.players[socket.id];
        delete this.sockets[socket.id];
    } 

    bullet(socket) {

    }

    collision(socket) {

    }
}