/*
 Server entrypoint.
*/

const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
app.use(express.static("public"));
const server = createServer(app);
const io = new Server(server);
const path = require('path');
const Player = require("./classes/Player");

let host = "localhost";
let port = 3000;

// each room for client connections represents a possibly running game in this server variable.
let games = {};
// [code]: {state}
const gameSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,
  worldWidth: 5000,
  worldHeight: 5000,
};

// #TODO: what is the default state info right when we start the game?
// #TODO: how do we want the map to look when people begin a game?
// #TODO: identify spawn points on the map for people to start at.
// can just be a constant list of map coordinates kept per each part of the map
// #TODO: 

// let players = []; 
let players = {};
// initGame();



function initGameBoard() {
    // anything we need to get started
    // if we wanted to put items on the map at the start, this is where to do it.

}


function makeid(length) {
    let result = "";
    let characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(
            Math.floor(Math.random() * charactersLength),
        );
    }
    return result;
}

app.get("/game/:gameCode", (req, res) => {
    return res.sendFile("game.html", { root: __dirname });
})

app.get("/", (req, res) => {
    return res.sendFile(path.join(__dirname, 'public/index.html'));
})

app.post("/game", (req, res) => {
    // write a new game to server with a gameCode
    let gameCode = null;
    while (true) {
        gameCode = makeid(4);
        if (!games.hasOwnProperty(gameCode)) {
            break;
        }
    }
    games[gameCode] = {};
    return res.json({ gameCode });
});

io.on("connection", (socket) => {
    // add new connections to a game room
    console.log(socket.id, socket.handshake);
    let player = new Player(socket.id, )
    let urlParts = socket.handshake.headers.referer.split("/")
    let gameCode = urlParts[urlParts.length - 1];
    console.log(gameCode)
    // socket.join room being created - https://socket.io/docs/v4/rooms/
    socket.join(gameCode);
    socket.on("runGame", (playerObj, ))
    socket.on("tick")

    // example custom event foo taking data from client
    socket.on("foo", (data) => {
        console.log(data);
        // socket.emit("baz", "qux");
        io.to(gameCode).emit("baz", "qux")
    });
    
    socket.on("disconnecting", () => {
        // socket.rooms.size !== 0 but someone is leaving
        console.log(socket.rooms); // the Set contains at least the socket ID
    });

    socket.on("disconnect", () => {
        // socket.rooms.size === 0
    });

});

server.listen(port, host, () => {
    console.log(`http://${host}:${port}`);
});
