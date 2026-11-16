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
const Player = require("./classes/Player");
// const PlayerConfig = require("./classes/PlayerConfig");
// const PlayerData = require("./classes/PlayerData");
const Bullet = require("./classes/Bullet");
const Game  = require("./classes/Game.js");
const { makeid } = require("./utils.js");

let host = "localhost";
let port = 3000;

// each room for client connections represents a possibly running game in this server variable.
// each key in games is a 5-letter game id representing a room channel for socket connections.
// each value is another json object wherein each key is a player name and value is whatever
// state variable we need for that specific player.
let games = {};
let sessions = {};
let serverPlayers = {};

const gameSettings = {
  defaultSpeed: 3,
  defaultSize: 6,
//   defaultZoom: 1.5,
  worldWidth: 5000,
  worldHeight: 5000,
};



// dynamic url for creation of a new room.
app.get("/game/:gameCode", (req, res) => {
    return res.sendFile("game.html", { root: __dirname });
})

app.get("/", (req, res) => {
    return res.sendFile(path.join(__dirname, 'public/index.html'));
})

app.post("/game", (req, res) => {
    // write a new game to server. retrieve id as resp data to give to client
    let newGame = new Game();
    games[newGame.id] = newGame;

    let gameCode = newGame.id;
    
    return res.json({ gameCode });
});

function naiveGameLoop(gameCode) {
    // THE NAIVE LOOP: Just fire every 16ms (~60fps) blindly
    setInterval(() => {
        const speed = 5; // Pixels moved per tick directly

        for (const id in games[gameCode].players) {
            const p = players[id];
            if (p.inputs.up) p.y -= speed;
            if (p.inputs.down) p.y += speed;
            if (p.inputs.left) p.x -= speed;
            if (p.inputs.right) p.x += speed;
        }

        // Blindly blast state to everyone
        io.emit('updatePlayers', this.serializeGame());
    }, 1000 / 60);
}

io.on("connection", (socket) => {
    // connection event w/ client.
    console.log(socket.id, socket.handshake);
    let urlParts = socket.handshake.headers.referer.split("/");
    let gameCode = urlParts[urlParts.length - 1];
    console.log(`Connecting client ${socket.id} to game ${gameCode}`);
    // socket.join room being created - https://socket.io/docs/v4/rooms/
    socket.join(gameCode);
    games[gameCode].addPlayer(new Player(
        socket.id,
        gameSettings,
        // random starting positions for now
        Math.random() * gameSettings.worldWidth,
        Math.random() * gameSettings.worldHeight,
    ));
    console.log("Games");
    console.log(games);
    // broadcast the state of all players to everyone so they get the new player
    // so clients can render.
    io.to(gameCode).emit("updatePlayers", Object.values(games[gameCode].players).serializeForUpdate())

    socket.on("shoot", (playerObj) => {
        // shoot button has been pressed
        let bullet = new Bullet(makeid(5), socket.id)
    } )


    /*socket.on("initGame", (playerObj) => {
        // const playerName = playerObj.playerName;
        // const playerConfig = new PlayerConfig(gameSettings);
        // const playerData = new PlayerData(playerName, gameSettings);
        // player = new Player(socket.id, playerConfig, playerData);
        // players.push({ playerData })
    })*/

    // example custom event foo taking data from client
   socket.on("foo", (data) => {
        console.log(data);
        // socket.emit("baz", "qux");
        io.to(gameCode).emit("baz", "qux")
    });
    
    socket.on("disconnecting", () => {
        // socket.rooms.size !== 0 but someone is leaving
        console.log("disconnecting event");
        console.log(socket.rooms); // the Set contains at least the socket ID
        console.log(player);
        console.log(games);
    });

    socket.on("disconnect", () => {
        // i thought this would fire if the socket had 0 rooms... don't think that's true
        // socket.rooms.size === 0
        console.log("disconnect event");
        console.log(player);
        games[gameCode].removePlayer(games[gameCode].players[socket.id])
        io.to(gameCode).emit(
            "playerDisconnected",
        socket.id
        );
        console.log("Games now:")
        console.log(games);
    });

});

server.listen(port, host, () => {
    console.log(`http://${host}:${port}`);
});
