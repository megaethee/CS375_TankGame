const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
app.use(express.static("public"));
const server = createServer(app);
const io = new Server(server);
const path = require('path');

let host = "localhost";
let port = 3000;

let games = {};
// [code]: {state}
// #TODO: what is the default state info?
let players = []; 
// initGame();

/*
 * From: https://github.com/rumduth/AgarIO-Clone#%EF%B8%8F-architecture-overview
 * Connection: Client connects via Socket.io
 * Initialization: Server sends initial game state (orbs, player index)
 * Movement: Client sends movement vectors via 'tock' events
 * Updates: Server broadcasts game state via 'tick' events
 * Collisions: Server handles collision detection and scoring 
 */

function initGame() {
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
    console.log(socket.id, socket.handshake);
    let player = {};
    let urlParts = socket.handshake.headers.referer.split("/")
    let gameCode = urlParts[urlParts.length - 1];
    console.log(gameCode)
    socket.join(gameCode);

    socket.on("foo", (data) => {
        console.log(data);
        // socket.emit("baz", "qux");
        io.to(gameCode).emit("baz", "qux")
    });

});

server.listen(port, host, () => {
    console.log(`http://${host}:${port}`);
});
