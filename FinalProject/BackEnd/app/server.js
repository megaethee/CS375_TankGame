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

// what if we had trhe home page go to a startMenu.html?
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
    // note that socket will always represent one individual client's socket.
    // in most of these functions, we can just reference socket and it will get the correct client.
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
    const room = games[gameCode]; // instance
    // at some point .addPlayer() was removed. this needs to stay here.
    const tank = room.addTank(socket);
    console.log("Tank count:", Object.keys(room.tanks).length);
    console.log("Tank IDs:", Object.keys(room.tanks));

    // tell the new player about everyone.
    // I miss my wife (serializeJson())... I miss her a lot...
    socket.emit("gameState", {
        tanks: room.tanks
    });
    // will broadcast a tankJoined event to anyone in this socket room currently.
    socket.to(gameCode).emit("tankJoined", tank);

    //naiveGameLoop(gameCode, conData);
    // my gut says this is unnecessary.
    socket.on("checkOthers", (id) => {
        games[gameCode].checkTanks(io, id);
    });

    socket.on("tankMovement", (data) => {
        //console.log(data.moveDir.x);
        games[gameCode].tanks[socket.id].direction.x = data.move.x; 
        games[gameCode].tanks[socket.id].direction.y = data.move.y; 
        // games[gameCode].tanks[socket.id].curPos = data.pos;
        //conData = data;
        //games[gameCode].tanks[data.id].curPos = data.curPos;
        // io.to(gameCode).emit('tankMoved', games[gameCode].tanks[data.id]);   
    });
    // example custom event foo taking data from client
   socket.on("foo", (data) => {
        console.log(data);
        // socket.emit("baz", "qux");
        io.to(gameCode).emit("baz", "qux")
    });
    room.startGameLoop(io, socket); 
    
    socket.on("disconnecting", (reason) => {
        // const player = games[gameCode].players[socket.id];
        // socket.rooms.size !== 0 but someone is leaving
        console.log(`${socket.id} is leaving`);
        console.log(reason);
        if(games[gameCode]) {
            games[gameCode].removePlayer(socket);
            socket.to(gameCode).emit(
                "tankLeft",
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