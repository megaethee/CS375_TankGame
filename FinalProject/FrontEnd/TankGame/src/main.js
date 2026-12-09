import { io } from "socket.io-client";
import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./Tank.js";
import { OtherTank } from "./otherTank.js";
import { InputManager } from "./InputManager";

let socket = null;
let inputManager = null;
let walls = null;
let clientSocketId = null;
let allTanks = {}; //not naming tankArr cuz it's not an array.
// we do not need mousePos. inputManager tracks that.

async function connect() { 
    // If running in development, the url argument needs to be specified since the server will listen on port 3000.
    // but when express serves everything, we don't need to specify the url.
    //socket = import.meta.env.DEV
    //  ? io("http://localhost:5173/backend")
    //  : io(); // accesses port 8000
    //this.socket.on("connect", () => {
    //  console.log(`client ${this.socket.id} connected`); 
    //})
    
    socket = io();
    // connect is a builtin event that will be emitted the second a client has connected to the server socket.
    socket.on("connect", () => {
        console.log(`client ${socket.id} connected`);
        clientSocketId = socket.id;
    });


    // these events are unnecessary... both of them.
    // io() in and of itself is an event and should be when the backend makes a Tank on its side.
    // socket.emit("connectTank");
    // socket.on("tankConnected", (data) => {
    //   console.log(data);  
    //   tempID = data.id;
      // start();
    //tank.playerID = data.id; 
}

function createOtherTank(app, tankData) {
}

async function start() { 
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#a2a2f2", resizeTo: window });

  // Append the application canvas to the document body
  const pixiContainer = document.getElementById("pixi-container");
  if (pixiContainer) {
    pixiContainer.appendChild(app.canvas);
  }
 
  // Walls
  const wallSize = 20;
  const topwall = new Graphics().rect(0, 0, 600, wallSize).fill("black");
  topwall.position.set(300, wallSize / 2);
  const leftwall = new Graphics().rect(0, 0, wallSize, 400).fill("black");
  leftwall.position.set(wallSize / 2, 200);
  const rightwall = new Graphics().rect(0, 0, wallSize, 400).fill("black");
  rightwall.position.set(600 - wallSize / 2, 200);
  const bottomwall = new Graphics().rect(0, 0, 600, wallSize).fill("black");
  bottomwall.position.set(300, 400 - wallSize / 2);
  walls = [topwall, leftwall, rightwall, bottomwall];
  for (let wall of walls) {
    wall.pivot.set(wall.width / 2, wall.height / 2);
    app.stage.addChild(wall);
  }
     
  // Tank graphic for this client.
  const tank = new Tank(socket);
  tank.initTank(app, window, socket); 
  console.log(tank.playerID); 
  allTanks[tank.playerID] = tank;
  // socket.emit("checkOthers", tank.playerID);
  
  // one time snapshot of current gameState, if there's an ongoing game.
  socket.on("gameState", (data) => { 
   for (const [id, serverTank] of Object.entries(data.tanks)) {
      if (serverTank.id !== socket.id && allTanks[serverTank.id] === undefined) {
        console.log("Creating another tank");  
        allTanks[serverTank.id] = new Tank();
        allTanks[serverTank.id].init(app, serverTank.curPos); 
        // allTanks[data].projectedPos = serverTanks[data].projPos; 
        // allTanks[data].rotation = serverTanks[data].rotation;
        // allTanks[data].movespeed = serverTanks[data].movespeed;
      }
    }
    console.log(allTanks);

  });
    

  // immediately saving a new tank to the game
  socket.on("tankJoined", (tankData) => {
    if (tankData.id === socket.id || allTanks[tankData.id]) {
        return;
    };
    allTanks[tankData.id] = new OtherTank(app, tankData.curPos);
    allTanks[tankData.id].id =tankData.id;
    allTanks[tankData.id].initOtherTank(app, tankData.curPos);
    console.log(`Created tank ${tankData.id}`);
    console.log(allTanks);
  })

  // any keypress we can hear from the client's tank.
  socket.on("tankMoved", (data) => {   
      if (data.id !== socket.id) {
        allTanks[data.id].direction = data.direction;
      }
  });
  
  socket.on("tankDisconnecting", (id) => {
    if(!allTanks[id]) return;
    app.stage.removeChild(allTanks[id].player);
    // allTanks[id].destroy(), remove from scene
    delete allTanks[id];
  });
  // Listen for animate update
 
  //socket.on("mouseMoved", (data) => {
  //})

  app.ticker.add((time) => {  
    // maybe... maybe instead of tank.update, I make a tank.renderPosition function and have it called here instead.
    tank.update(app, time, walls);
    // socket.emit("updateTankData", {   
    //   id: tank.playerID, 
    //   moveDir: tank.moveDir,
    //   mousePosition: tank.mousePos,
    //   pos: { x: tank.player.position.x, y: tank.player.position.y },
    //   movespeed: tank.movespeed 
    // });

    for (const [tankId, otherTank] of Object.entries(allTanks)) { 
      if(tankId !== tank.playerID) {
        otherTank.update(app, time, walls);
      }
      //console.log(otherTank);
      // for loop change
    }  
  });
}

await connect();
start();