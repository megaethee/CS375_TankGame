/*
 Server entrypoint.
*/

const express = require("express");
const cors = require("cors");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
// set up public client folder
app.use(express.static("public"));
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  allowEIO3: true,
  methods: ["GET", "POST"]
}));
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true,
    }
});
const path = require('path');
// const PlayerConfig = require("./models/PlayerConfig");
// const PlayerData = require("./models/PlayerData");
const Bullet = require("./models/Bullet.js");
const Game  = require("./models/Game.js");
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
    return res.sendFile(path.join(__dirname, 'public/gameindex.html'));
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

    // better than just having an interval
function  frame() {
    game.update();
    this.render();
    requestAnimationFrame(frame); // request the next frame
}

function render() {
    console.log("Not yet implemented");

}


function naiveGameLoop(gameCode) {    
    // THE NAIVE LOOP: Just fire every 16ms (~60fps) blindly
    let interval = setInterval(() => {
        const game = games[gameCode];
        game.update();
        io.to(gameCode).emit('gameState', game.serializeGame());
        //    game.render();

        // Blindly blast state to everyone
        // i have not put much thought into serializeGame... it might not be the best way to implement this stuff. The professor didn't love it.
        // personally I feel it can be made to work but I understand if people don't want to make something like this.
        // just know, it came from https://github.com/vzhou842/example-.io-game/blob/d8ee37fa5a4307cdf1a5e683e2b434fc5b4df9a2/src/server/game.js#L100
    }, 1000 / 60);
}

io.on("connection", (socket) => {
    // connection event w/ client.
    console.log(socket.id, socket.handshake);
    let urlParts = socket.handshake.headers.referer.split("/");
    let gameCode = urlParts[urlParts.length - 1];
    if (!games[gameCode]) {
        console.log(`Error: game ${gameCode} not found.`);
        socket.disconnect();
        return;
    }
    console.log(`Connecting client ${socket.id} to game ${gameCode}`);
    // socket.join room being created - https://socket.io/docs/v4/rooms/
    socket.join(gameCode);
    games[gameCode].addPlayer(socket);
    console.log("Games");
    console.log(games);
    // broadcast the state of all players to everyone so they get the new player
    // so clients can render.
    // io.to(gameCode).emit("updatePlayers", Object.values(games[gameCode].players).serializeForUpdate())

    socket.on("startGame", () => {
        const game = games[gameCode]
        if(!game.running) {
            game.startGameLoop(io);
        }
    });

    socket.on("movementInput", (moveVector) => {
        games[gameCode].handleDirectionInput(socket.id, moveVector);
        // leaving this here to illustrate what's happening when people move.
        // const player = games[gameCode].players[socket.id];
        // if(!player) {
        //     return
        // }
        // player.direction.x = moveVector.x;
        // player.direction.y = moveVector.y;
        // handleDirection effectively does the above.
        // then on next frame in update, this info is used to change player position

        // this code below applies to if the server were to store all inputs for all players.
        // let moveX = 0; moveY = 0;
        // if (this.input.up) moveY += 1;
        // if (this.input.down) moveY -= 1;
        // if (this.input.left) moveX -= 1;
        // if (this.input.right) moveX += 1;
        // games[gameCode].update();
    })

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

server.listen(port, host, () => {
    console.log(`http://${host}:${port}`);
});