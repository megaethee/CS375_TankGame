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
let mousePos = { x: 0, y: 0 };
let lastMovementVector = { x: 0, y: 0 };

let deathDiv = document.getElementById("deathOverlay");
let lobbyButton = document.getElementById("lobby");
let spectateButton = document.getElementById("spectate");
let spectateDiv = document.getElementById("spectating")
let toLobbyButton = document.getElementById("toLobby");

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
  tank.initTank(app, window, socket, socket); 
  console.log(tank.playerID); 
  // Tell recently connected tank to check back for all tanks in game room and create duplicates of them
  socket.emit("checkOthers", tank.playerID);
  
  // Create duplicate; both when checking back and when connecting 
  socket.on("createOther", (data) => { 
    if (data.id !== socket.id && tankArr[data.id] === undefined) {
      console.log("Creating other tank");  
      tankArr[data.id] = new OtherTank();
      tankArr[data.id].initOtherTank(app, data.projPos); 
    }
    console.log(tankArr);
  });

  socket.on("state", (serverTanks) => {
    //console.log(serverTanks); 
    for (const data in serverTanks) { 
      if (data !== tank.playerID && tankArr[data] !== undefined) {    
        tankArr[data].projectedPos = serverTanks[data].projPos; 
        tankArr[data].rotation = serverTanks[data].rotation;
        tankArr[data].movespeed = serverTanks[data].movespeed;
      }
    }
  });  

  socket.on("deathState", () => { 
    app.stage.removeChild(tank.player);
    deathDiv.style.display = 'flex'; 
    spectateButton.addEventListener("click", () => {
      deathDiv.style.display = 'none';
      spectateDiv.style.display = 'flex';
    });
    lobbyButton.addEventListener("click", () => {
      window.location.replace('/'); 
    });
    toLobbyButton.addEventListener("click", () => {
      window.location.replace('/');
    });
  });

  // Remove duplicate once disconnected 
  socket.on("playerDisconnected", (id) => {
    //app.stage.removeChild(tankArr[id].player);
    delete tankArr[id];
    console.log(tankArr);
  });
   
  app.ticker.add((time) => { 
    //console.log("Check 1");
    tank.update(app, time, walls);

    if (tank.moveDir.x !== lastMovementVector.x ||
      tank.moveDir.y !== lastMovementVector.y
    ) {
      socket.emit("updateTankData", {   
        id: tank.playerID, 
        moveDir: tank.moveDir,
        mousePosition: tank.mousePos, 
        movespeed: tank.movespeed 
      });
    } else {
      socket.emit("updateTankData", {   
        id: tank.playerID,  
        mousePosition: tank.mousePos, 
        movespeed: tank.movespeed 
      });
    }
    //console.log("Check 2"); 
    
    for (const otherTank in tankArr) {
      tankArr[otherTank].update(app, time, walls);
    }  
  });
}

await connect();
//start();