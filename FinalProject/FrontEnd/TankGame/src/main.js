import { io } from "socket.io-client";
import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./Tank.js";
import { OtherTank } from "./otherTank.js";
//import { InputManager } from "./InputManager";

let socket = null;
let inputManager = null;
let walls = null;
let tempID = null;
let tankArr = {};

async function connect() { 
    // If running in development, the url argument needs to be specified since the server will listen on port 3000.
    // but when express serves everything, we don't need to specify the url.
    //socket = import.meta.env.DEV
    //  ? io("http://localhost:3000")
    //  : io("http://localhost:5173"); // accesses port 8000
    //this.socket.on("connect", () => {
    //  console.log(`client ${this.socket.id} connected`); 
    //})
    
    socket = io();

    //socket.on("connect_error", (error) => {
    //  socket.close();
    //  socket = io("http://localhost:5173");
    //}); 

    socket.emit("connectTank");
    socket.on("tankConnected", (data) => {
      console.log(data);  
      tempID = data.id;
      start();
    //tank.playerID = data.id;
    }); 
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
     
  // Tank
  const tank = new Tank();
  tank.playerID = tempID;
  tank.initTank(app, window, socket); 
  console.log(tank.playerID); 
  // Tell recently connected tank to check back for all tanks in game room and create duplicates of them
  socket.emit("checkOthers", tank.playerID);
  
  // Create duplicate; both when checking back and when connecting 
  socket.on("createOther", (data) => { 
    if (data.id !== socket.id && tankArr[data.id] === undefined) {
      console.log("Creating other tank");  
      tankArr[data.id] = new OtherTank();
      tankArr[data.id].initOtherTank(app, data.curPos); 
    }
    console.log(tankArr);
  });

  socket.on("state", (data) => {

  });
  // Catch movement to apply it to duplicates 
  socket.on("tankMoved", (data) => {   
      if (data.id !== socket.id) {  
        tankArr[data.id].moveDir.x = data.dirX; 
        tankArr[data.id].moveDir.y = data.dirY;    
      }
  });  
  socket.on("tankSprinted", (data) => {
    if (data.id !== socket.id)
      tankArr[data.id].movespeed = data.movespeed;
  });

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('pointermove', (event) => {
    tank.setMousePos(event.global.x, event.global.y);    
    socket.emit("tankRotation", { id: tank.playerID, angle: -Math.atan2(event.global.x - tank.player.x, event.global.y - tank.player.y) }); 
  });
  socket.on("tankRotated", (data) => { 
    if (data.id !== socket.id) {
      tankArr[data.id].rotation = data.rotation;
    }
  });

  // Remove duplicate once disconnected 
  socket.on("playerDisconnected", (id) => {
    app.stage.removeChild(tankArr[id].player);
    delete tankArr[id];
    console.log(tankArr);
  });
   
  app.ticker.add((time) => {  
    tank.update(app, time, walls);
     
    for (const otherTank in tankArr) { 
      //console.log(otherTank);
      // for loop change
      tankArr[otherTank].update(app, time, walls);
    }  
  });
}

await connect();
//start();