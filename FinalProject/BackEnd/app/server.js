/*
 Server entrypoint.
*/

const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
// set up public client folder
app.use(express.static("public"));
const server = createServer(app);
const io = new Server(server);
const path = require('path');
const GameRoom  = require("./classes/GameRoom.js");
const { makeid } = require("./shared/utils.js");
const DrawingBullet = require("./classes/DrawingBullet.js");

let host = "localhost";
let port = 3000;

// each room for client connections represents a possibly running game in this server variable.
// each key in games is a 5-letter game id representing a room channel for socket connections.
// each value is another json object wherein each key is a player name and value is whatever
// state variable we need for that specific player.
let games = {};



// dynamic url for creation of a new room.
app.get("/game/:gameCode", (req, res) => {
    return res.sendFile(path.join(__dirname, 'public/build/gameindex.html'));
})

app.get("/", (req, res) => {
    return res.sendFile(path.join(__dirname, 'public/index.html'));
})

app.post("/game", (req, res) => {
    // write a new game to server. retrieve id as resp data to give to client
    let newGame = new GameRoom();
    games[newGame.id] = newGame;

    let gameCode = newGame.id;
    
    return res.json({ gameCode });
});


function naiveGameLoop(gameCode, data) {    
    // THE NAIVE LOOP: Just fire every 16ms (~60fps) blindly
    setInterval(() => { 
        if (gameCode && data !== null)
            io.to(gameCode).emit('tankMoved', games[gameCode].tanks(data.id));  

        // Blindly blast state to everyone
        //io.emit('updatePlayers', this.serializeGame());
    }, 1000 / 60);
}


io.on("connection", (socket) => {
    // connection event w/ client.
    // note that socket will always represent on individual client's socket.
    // we almost never have to include socket in any responses we send to the server actually
    console.log(socket.id, socket.handshake);
    let urlParts = socket.handshake.headers.referer.split("/");
    let gameCode = urlParts[urlParts.length - 1];
    let conData = null;
    if (!games[gameCode]) {
        console.log(`Error: game ${gameCode} not found.`);
        socket.disconnect();
        return;
    }
    console.log(`Connecting client ${socket.id} to game ${gameCode}`);
    // socket.join room being created - https://socket.io/docs/v4/rooms/
    socket.join(gameCode); 
    

    const room = games[gameCode];
   
    const tank = room.addTank(socket);
    console.log("Games");
    console.log(games); 
    console.log("Tank count:", Object.keys(room.tanks).length);
    console.log("Tank IDs:", Object.keys(room.tanks));
    // tell the new tank about everyone, including the new tank
    socket.emit("gameState", {
        tanks: room.tanks
    });
    // will broadcast a tankJoined event to anyone in this socket room currently with that tank's data.
    socket.to(gameCode).emit("tankJoined", tank);

 
    // my biggest problem with this event... is that it's sending currPos data and speed data to the server.
    // and leaving out the direction input data I desperately crave.
    // the server should be calculating curPos and speed from input. The only thing I actually want to keep from this is
    // rotation. But otherwise, I have to comment this out. I'm switching from updateTankData to a new event called
    // tankMovement probably.
    // I may have to separate the rotation event to something else.
    // also instead of calculating projected pos immediately
    
    /*
    socket.on("updateTankData", (data) => {  
        room.tanks[data.id].moveSpeed = data.movespeed;
        room.tanks[data.id].projPos = room.calculatePosition(data); 
        room.tanks[data.id].curPos = data.pos;
        room.tanks[data.id].rotation = room.calculateRotation(data);   
    });*/ 

    //represents a keyboard input being sent over
    // former event name: tankKeyMovement
    socket.on("tankInput", (data) => {
        const tank = room.tanks[socket.id];
        // tank doesn't exist yet
        if(!tank) {
            return;
        }
        if (data.move) {
            tank.direction.x = data.move.x; 
            tank.direction.y = data.move.y;
            tank.turretRotation = data.turretRotation;
        }
        // if(data.turretRotation !== undefined){
        //     tank.
        // }
        // for now, I'm trying to rely on tankInput for turretRotation.
        room.tanks[socket.id].turretRotation = data.turretRotation;

        
        // games[gameCode].tanks[socket.id].curPos = data.pos;
        //conData = data;
        //games[gameCode].tanks[data.id].curPos = data.curPos;
        // io.to(gameCode).emit('tankMoved', games[gameCode].tanks[data.id]);   
    });
    socket.on("shootBullet", () => {
        // make a new bullet.
        const tank = games[gameCode].tanks[socket.id];
        if (!tank || tank === undefined) {
            return;
        }
        const bulletX = tank.x + 
        Math.cos(tank.turretRotation) * 30;

        const bulletY = tank.y + Math.sin(tank.turretRotation) * 30;
        // games[gameCode].bullet.push(new DrawingBullet(
        //     socket.id,
        //     bulletX,
        //     bulletY,
        //     tank.turretRotation
        // ));

    });
    room.startGameLoop(io); 
    
    socket.on("disconnecting", (reason) => {
        // const player = games[gameCode].players[socket.id];
        // socket.rooms.size !== 0 but someone is leaving
        console.log(`${socket.id} is leaving`);
        console.log(reason);
        if(games[gameCode]) {
            games[gameCode].removePlayer(socket);
            socket.to(gameCode).emit(
                "tankDisconnecting",
                socket.id
            );
        }
        console.log(socket.rooms); // the Set contains at least the socket ID
    });

    socket.on("disconnect", (reason) => {
        // i thought this would fire if the socket had 0 rooms... don't think that's true
        // socket.rooms.size === 0
        console.log(`${socket.id} has disconnected`);
        console.log(reason);
        if (Object.keys(room.tanks).length === 0) {
            room.endGameLoop();
            delete games[gameCode];
        }
        console.log(`games now`);
        console.log(games);
    });

});

server.listen(port, '0.0.0.0', () => {
    console.log(`http://${host}:${port}`);
});