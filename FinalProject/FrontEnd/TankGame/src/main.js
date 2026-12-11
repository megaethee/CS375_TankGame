import { io } from "socket.io-client";
import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./Tank.js";
import { InputManager } from "./InputManager.js";
//import { InputManager } from "./InputManager";

let app = null;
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
  app = new Application();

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
  const tank = new Tank(app.stage); // calls .createGraphic() but doesn't set position
  // makes the tank hidden in the stage.
  tank.id = clientSocketId;
  // i am starting with main.js changes but know this Tank.initTank() is about to need a drastic change.
  // it should only create a rectangle graphic, and the rectangle graphic won't even have a position initially.
  // the listeners are going to be moved to main.js
  allTanks[socket.id] = tank;
  console.log(socket.id); 



  // server snapshot in full... I think
    /*{
        id,
        pos: {
            x,
            y
        },
        rotation,
        turretRotation,
        sprintCharge,
        map which has map.walls()
    }*/ 
  // one time snapshot of current gameState, if there's an ongoing game.
  socket.on("gameState", (data) => { 
    for (const [id, serverTankData] of Object.entries(data.tanks)) {
      const tank = getOrCreateTank(app.stage, id);
      tank.renderGraphic(serverTankData);
    }
    // setWalls(data.map.walls) // should be a list of info we need to pass to the walls.
  }); 
  // immediately saving a new tank to the game
  socket.on("tankJoined", (tankData) => {
    if (tankData.id === socket.id || allTanks[tankData.id]) {
        return;
    };
    // beginning to remove otherTank. otherTank is partly contributing to all the extra events we have rn
    const otherTank = getOrCreateTank(app.stage, tankData.id)
    console.log(`Created tank ${otherTank.id}`);
    console.log(allTanks);
  });

  // Remove duplicate once disconnected 
  socket.on("tankDisconnecting", (id) => {
    if(!allTanks[id]) return;
    app.stage.removeChild(allTanks[id].graphic); // remove from the scene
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
    if (  
      inputManager.hasInputChanged()
    ) {
        socket.emit("tankInput", {
          move: inputManager.getDirectionalInputVector(),
          turretRotation: getTurretRotation()
        });
    }
    if (inputManager.didShoot()) {
      socket.emit("shootBullet");
    }
    inputManager.commitInputs();
  });
}

function getOrCreateTank(stage, tankId) {
    if (!allTanks[tankId]) {
        allTanks[tankId] = new Tank(stage);
        allTanks[tankId].id = tankId;
    }

    return allTanks[tankId];
}

function getTurretRotation() {
  const tank = allTanks[clientSocketId];
  if(!tank) {
    return 0;
  }
  const mouse = inputManager.getMousePosition();
  const dx = mouse.x - tank.graphic.position.x;
  const dy = mouse.y - tank.graphic.position.y;
  const angle = -Math.atan2(dx, dy);
  return angle;
  
}
await connect();
// if I kept start() here, it's possible start() runs before connect finishes and no clientTankId is set. start() is in the "connection" event handler now.
// someone had it that way before and that's absolutely the right call.
// pretty sure promise syntax might have been the move here?


