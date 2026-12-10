import { io } from "socket.io-client";
import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./Tank.js";
import { OtherTank } from "./otherTank.js";
import { InputManager } from "./InputManager.js";
//import { InputManager } from "./InputManager";

let socket = null;
let inputManager = null;
let walls = null;
let clientSocketId = null;
let allTanks = {}; //not naming tankArr cuz it's not an array.
// we do not need mousePos. inputManager tracks that.
// used for inputs. Starts off to represent nothing being pressed at all.
let lastMovementVector = {
  x: 0, y: 0
}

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
    // connect is a builtin event that will be emitted the second a client has connected to the server socket.
    // can fully replace a lot of the tankConnect stuff we had single handedly.
    socket.on("connect", () => {
        console.log(`client ${socket.id} connected`);
        clientSocketId = socket.id;
        start();
    });

    //socket.on("connect_error", (error) => {
    //  socket.close();
    //  socket = io("http://localhost:5173");
    //}); 

    // I'm taking connectTank and tankConnect out back... just watch the rabbits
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
  tank.id = clientSocketId;
  // i am starting with main.js changes but know this Tank.initTank() is about to need a drastic change.
  // it should only create a rectangle graphic, and the rectangle graphic won't even have a position initially.
  // the listeners are going to be moved to main.js
  tank.initTank(app, window, socket); 
  allTanks[socket.id] = tank;
  console.log(socket.id); 

  // we're gonna need more rabbits... I want these events replaced by strategic gameState and tankJoined events.
  // socket.emit("checkOthers", tank.playerID);
  
  // Create duplicate; both when checking back and when connecting 
  // socket.on("createOther", (data) => { 
  //   if (data.id !== socket.id && tankArr[data.id] === undefined) {
  //     console.log("Creating other tank");  
  //     tankArr[data.id] = new OtherTank();
  //     tankArr[data.id].initOtherTank(app, data.curPos); 
  //   }
  //   console.log(tankArr);
  // });

  // one time snapshot of current gameState, if there's an ongoing game.
  socket.on("gameState", (data) => { 
   for (const [id, serverTank] of Object.entries(data.tanks)) {
      if (serverTank.id !== socket.id && allTanks[serverTank.id] === undefined) {
        console.log("Creating another tank");  
        allTanks[serverTank.id] = new otherTank();
        allTanks[serverTank.id].initTank(app, serverTank.pos); // The parameters here are incorrect.
        // granted i'm about to have to do surgery on Tank.js so the parameters for multiple methods will all change.
        // now unlike before, we can actually position the graphic for Tank immediately with this snapshot. 
        // allTanks[data].rotation = serverTanks[data].rotation;
      }
      if (!allTanks[id]) {
          continue;
      }
      allTanks[id].player.position.set(
        serverTank.pos.x,
        serverTank.pos.y
      );
    }
  }); 
  // immediately saving a new tank to the game
  socket.on("tankJoined", (tankData) => {
    if (tankData.id === socket.id || allTanks[tankData.id]) {
        return;
    };
    // beginning to remove otherTank. otherTank is partly contributing to all the extra events we have rn
    allTanks[tankData.id] = new Tank(app, tankData.pos);
    allTanks[tankData.id].id = tankData.id;
    allTanks[tankData.id].initTank(app, tankData.pos);
    console.log(`Created tank ${tankData.id}`);
    console.log(allTanks);
  })

  // Remove duplicate once disconnected 
  socket.on("tankDisconnecting", (id) => {
    if(!allTanks[id]) return;
    app.stage.removeChild(allTanks[id].player); // remove from the scene
    // allTanks[id].destroy()
    delete allTanks[id];
  });

  // any keypress we can hear from the client's tank.
  // i had this here but now I've commented it out. I don't think this should be a socket event but it might make a decent custom event for the window or something.
  // socket.on("tankMoved", (data) => {   
  //     if (data.id !== socket.id) {
  //       allTanks[data.id].direction = data.direction;
  //     }
  // });

  // if the game is beginning. then I want to add inputManager.
  inputManager = new InputManager()

   
  app.ticker.add((time) => { 
    const movementVector =
        inputManager.getDirectionalInputVector();

    if (
        movementVector.x !== lastMovementVector.x ||
        movementVector.y !== lastMovementVector.y
    ) {
        socket.emit("tankKeyPress", {
            move: movementVector
        });

        lastMovementVector = movementVector;
    }
    tank.update(app, time, walls);
    /*
    socket.emit("updateTankData", {   
      id: tank.playerID, 
      moveDir: tank.moveDir,
      mousePosition: tank.mousePos,
      pos: { x: tank.player.position.x, y: tank.player.position.y },
      movespeed: tank.movespeed 
    });*/ 
    // We are gonna need to emit some data but not like this.
    //console.log("Check 2"); 
    
    for (const [tankId, otherTank] of Object.entries(allTanks)) { 
      if(tankId !== tank.id) {
        otherTank.update(app, time, walls);
      }
      
    }  
  });
}

await connect();
//if I kept start() here, it's possible start() runs before connect finishes and no clientTankId is set.