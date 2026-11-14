/*
 Server entrypoint.
*/

const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
<<<<<<< HEAD
// set up public client folder
=======
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca
app.use(express.static("public"));
const server = createServer(app);
const io = new Server(server);
const path = require('path');
const Player = require("./classes/Player");
<<<<<<< HEAD
// const PlayerConfig = require("./classes/PlayerConfig");
// const PlayerData = require("./classes/PlayerData");
const Bullet = require("./classes/Bullet");
const { makeid } = require("./utils.js")
=======
const PlayerConfig = require("./classes/PlayerConfig");
const PlayerData = require("./classes/PlayerData");
const Bullet = require("./classes/Bullet");
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca

let host = "localhost";
let port = 3000;

// each room for client connections represents a possibly running game in this server variable.
// each key in games is a 5-letter game id representing a room channel for socket connections.
// each value is another json object wherein each key is a player name and value is whatever
// state variable we need for that specific player.
let games = {};
<<<<<<< HEAD
let sessions = {};
let serverPlayers = {};
/*
    games keys so far:
    games[gameCode] = {
            players: {},
            bullets: {},
        }; 
*/
=======
// [code]: {state}
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca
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



// dynamic url for creation of a new room.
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
    games[gameCode] = {
        players: {},
        bullets: {},
    };
    return res.json({ gameCode });
});

io.on("connection", (socket) => {
    // connection event w/ client.
    console.log(socket.id, socket.handshake);
<<<<<<< HEAD
    let urlParts = socket.handshake.headers.referer.split("/");
    let gameCode = urlParts[urlParts.length - 1];
    console.log(gameCode);
=======
    let urlParts = socket.handshake.headers.referer.split("/")
    let gameCode = urlParts[urlParts.length - 1];
    console.log(gameCode)
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca
    // socket.join room being created - https://socket.io/docs/v4/rooms/
    socket.join(gameCode);
    // random starting positions for now
    let spawnX = Math.random() * gameSettings.worldWidth;
    let spawnY = Math.random() * gameSettings.worldHeight;
    // const playerName = `player_${socket.id}`
<<<<<<< HEAD
    
=======
    let playerId = makeid(4)
    let playerName = `player_${playerId}_${Date.now()}`
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca

    let player = new Player(
        socket.id,
        // new PlayerConfig(gameSettings), // will reintroeduce once we have enough complexity
        gameSettings,
<<<<<<< HEAD
        // new PlayerData(playerName),
        spawnX,
        spawnY
    );
    // games[gameCode].players[playerName] = player;
    games[gameCode].players[socket.id] = player;
    allPlayers.push(player);
    console.log("Games");
    console.log(games);
=======
        playerName,
        new PlayerData(`${socket.id}`),
        spawnX,
        spawnY
    );
    games[gameCode].players[playerName] = player;
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca

    socket.on("shoot", (playerObj) => {
        // shoot button has been pressed
        let bullet = new Bullet(makeid(5), socket.id)
    } )


<<<<<<< HEAD
    /*socket.on("initGame", (playerObj) => {
=======
    socket.on("initGame", (playerObj) => {
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca
        // const playerName = playerObj.playerName;
        // const playerConfig = new PlayerConfig(gameSettings);
        // const playerData = new PlayerData(playerName, gameSettings);
        // player = new Player(socket.id, playerConfig, playerData);
        // players.push({ playerData })
<<<<<<< HEAD
    })*/

    // example custom event foo taking data from client
   socket.on("foo", (data) => {
=======
    })
    socket.on("tick")

    // example custom event foo taking data from client
    socket.on("foo", (data) => {
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca
        console.log(data);
        // socket.emit("baz", "qux");
        io.to(gameCode).emit("baz", "qux")
    });
    
    socket.on("disconnecting", () => {
        // socket.rooms.size !== 0 but someone is leaving
<<<<<<< HEAD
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
        delete games[gameCode].players[socket.id];
        io.to(gameCode).emit(
            "playerDisconnected",
        socket.id
        );
        console.log("Games now:")
        console.log(games);
=======
        console.log(socket.rooms); // the Set contains at least the socket ID
    });

    socket.on("disconnect", () => {
        // socket.rooms.size === 0
        delete games[gameCode].players[playerName];
        io.to(gameCode).emit(
            "playerDisconnected",
        socket.id
    );
>>>>>>> 0746fe3d859b9efa938eac9de42ecc70566058ca
    });

});

server.listen(port, host, () => {
    console.log(`http://${host}:${port}`);
});
