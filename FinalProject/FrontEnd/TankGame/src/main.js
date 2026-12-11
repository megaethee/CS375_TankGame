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
let mousePos = { x: 0, y: 0 }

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
  await app.init({ background: "#a2a2f2", 
    resizeTo: window, 
    resolution: window.devicePixelRation || 1,
    autoDensity: true
  });

  // Append the application canvas to the document body
  const pixiContainer = document.getElementById("pixi-container");
  if (pixiContainer) {
    pixiContainer.appendChild(app.canvas);
  }
 
  // Walls
  const wallSize = 20;
  const topwall = new Graphics().rect(0, 0, app.screen.width*2, wallSize).fill("black");
  topwall.position.set(300, wallSize / 2);
  const leftwall = new Graphics().rect(0, 0, wallSize, app.screen.height*2).fill("black");
  leftwall.position.set(wallSize / 2, 200);
  const rightwall = new Graphics().rect(0, 0, wallSize, app.screen.height*2).fill("black");
  rightwall.position.set(app.screen.width - wallSize / 2, 200);
  const bottomwall = new Graphics().rect(0, 0, app.screen.width*2, wallSize).fill("black");
  bottomwall.position.set(300, app.screen.height - wallSize / 2);
  walls = [topwall, leftwall, rightwall, bottomwall];
  for (let wall of walls) {
    wall.pivot.set(wall.width / 2, wall.height / 2);
    app.stage.addChild(wall);
  }
     
  // Tank
  const tank = new Tank();
  tank.playerID = tempID;
  tank.initTank(app, window, wallSize);  
  console.log(tank.playerID); 
  // Tell recently connected tank to check back for all tanks in game room and create duplicates of them
  socket.emit("checkOthers", tank.playerID);
  
  // Create duplicate; both when checking back and when connecting 
  socket.on("createOther", (data) => { 
    console.log(data.isDead);
    if (data.id !== socket.id && tankArr[data.id] === undefined && data.isDead === false) {
      console.log("Creating other tank");  
      tankArr[data.id] = new OtherTank();
      tankArr[data.id].initOtherTank(app, { x: data.curPos.x*app.screen.width-wallSize*2, 
        y: data.curPos.y*app.screen.height-wallSize*2
      }); 
    }
    console.log(tankArr);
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
    app.stage.removeChild(tankArr[id].player);
    delete tankArr[id];
    console.log(tankArr);
  });
  
  socket.on("state", (serverTanks) => {
    //console.log(serverTanks); 
    for (const data in serverTanks) { 
      if (data !== tank.playerID && tankArr[data] !== undefined) {    
        tankArr[data].pos = { x: serverTanks[data].curPos.x*app.screen.width,
          y: serverTanks[data].curPos.y*app.screen.height }; 
        tankArr[data].rotation = serverTanks[data].rotation;
        tankArr[data].movespeed = serverTanks[data].movespeed;
      }
    }
  });  

  function AABBCollision(obj1, obj2) {
    const bounds1 = obj1.getBounds();
    const bounds2 = obj2.getBounds();

    return (
      bounds1.x < bounds2.x + bounds2.width &&
      bounds1.x + bounds1.width > bounds2.x &&
      bounds1.y < bounds2.y + bounds2.height &&
      bounds1.y + bounds1.height > bounds2.y
    )
  }

  setInterval(() => {
    // player collision
    for (const otherTank in tankArr) {
      if (AABBCollision(tank.player, tankArr[otherTank].player) && tank.movespeed > 2) { 
        console.log("Colliding");
        app.stage.removeChild(tankArr[otherTank].player);
        socket.emit("killed", otherTank); 
      }
    }

    socket.emit("updateTankData", {   
      id: tank.playerID, 
      moveDir: tank.moveDir,
      mousePosition: tank.mousePos,
      pos: { x: tank.player.position.x, 
        y: tank.player.position.y,
        sW: app.screen.width,
        sH: app.screen.height }, 
      movespeed: tank.movespeed 
    });
  }, 50);

  app.ticker.add((time) => { 
    //console.log("Check 1");
    tank.update(app, time, walls); 
    //console.log("Check 2"); 
    
    for (const otherTank in tankArr) {
      tankArr[otherTank].update(app, time, walls);
    }  
  });
}

await connect();
//start();