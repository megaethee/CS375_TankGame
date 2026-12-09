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

    // better than just having an interval
//function  frame() {
//    game.update();
//    this.render();
//    requestAnimationFrame(frame); // request the next frame
//}
//
//function render() {
//    console.log("Not yet implemented");
//
//}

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
    console.log("Games");
    console.log(games); 

    const room = games[gameCode]; 

    socket.on("connectTank", () => {
        room.addTank(io, socket); 
    });
    
    socket.on("checkOthers", (id) => {
        room.checkTanks(io, id);
    });  

    room.update(socket);
    room.startGameLoop(io, socket);

    //socket.on("tankMovement", (data) => {
    //    //console.log(data.moveDir.x);  
    //    games[gameCode].tanks[data.id].dirX = data.moveDir.x; 
    //    games[gameCode].tanks[data.id].dirY = data.moveDir.y; 
    //    games[gameCode].tanks[data.id].curPos = data.pos; 
    //    
    //    //conData = data;
    //    //games[gameCode].tanks[data.id].curPos = data.curPos;
    //    io.to(gameCode).emit('tankMoved', games[gameCode].tanks[data.id]);   
    //}); 
    //socket.on("tankSprinting", (data) => {
    //    games[gameCode].tanks[data.id].movespeed = data.movespeed;
    //    io.to(gameCode).emit('tankSprinted', games[gameCode].tanks[data.id]);
    //}); 

    //socket.on("tankRotation", (data) => {
    //    games[gameCode].tanks[data.id].rotation = data.angle; 

    //    io.to(gameCode).emit('tankRotated', games[gameCode].tanks[data.id]);
    //});
    //// example custom event foo taking data from client
    //socket.on("foo", (data) => {
    //    console.log(data);
    //    // socket.emit("baz", "qux");
    //    io.to(gameCode).emit("baz", "qux")
    //});
    
    socket.on("disconnecting", (reason) => {
        // const player = games[gameCode].players[socket.id];
        // socket.rooms.size !== 0 but someone is leaving
        console.log(`${socket.id} is leaving`);
        console.log(reason);
        if(games[gameCode]) {
            games[gameCode].removePlayer(socket);
            socket.to(gameCode).emit(
                "playerDisconnected",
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
        console.log(`games now`);
        console.log(games);
    });

});

server.listen(port, '0.0.0.0', () => {
    console.log(`http://${host}:${port}`);
});