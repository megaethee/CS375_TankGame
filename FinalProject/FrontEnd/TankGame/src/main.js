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

async function connect() { 
    // If running in development, the url argument needs to be specified since the server will listen on port 3000.
    // but when express serves everything, we don't need to specify the url.
    //socket = import.meta.env.DEV
    //  ? io("http://localhost:3000")
    //  : io("http://localhost:5173"); // accesses port 8000
    //this.socket.on("connect", () => {
    //  console.log(`client ${this.socket.id} connected`); 
    //})
    
    socket = io("http://localhost:3000");

    //socket.on("connect_error", (error) => {
    //  socket.close();
    //  socket = io("http://localhost:5173");
    //}); 

    socket.emit("connectTank", true);
    socket.on("tankConnected", (data) => {
      console.log(data); 
      tempID = data.id;
    //tank.playerID = data.id;
    });
    start();
}

async function start() {
  let tankArr = [];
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
  tank.initTank(app, window, socket);
  tank.playerID = tempID;
  console.log(tank.playerID); 
  
  //console.log(tank.playerID);
  //socket.on("tankConnected", (data) => {
  //  //if (data.id !== socket.id);
  //  tankArr[data.id] = new OtherTank();
  //  tankArr[data.id].initOtherTank(app, window, socket);
  //});
 
  // Listen for animate update
 
  //socket.on("mouseMoved", (data) => {
  //})
  app.ticker.add((time) => {  
    tank.update(app, walls, time);
    //console.log(tank.moveDir.x);

    //socket.on("tankMoved", (data) => {
    //  tankArr[data.id].moveDir.x = data.dirX;
    //  tankArr[data.id].moveDir.y = data.dirY;
    //  tankArr[data.id].update();
    //}); 
  });
}

await connect();
//start();
