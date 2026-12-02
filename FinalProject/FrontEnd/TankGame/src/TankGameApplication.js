import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./tank.js";
// I installed socket.io-client to FrontEnd/TankGame/.
import { io } from "socket.io-client";


// several decisions about this class came from trying to emanate structures and ideas from
// colyseus's pixijs project template.
class TankGameApplication extends Application {
    tank = null;
    drawing = null; 
    walls = [];
    players = {}; // k: socketid. v: Graphics
    socket = null; // socket for this client
    async init () {
        await super.init({
            background: "#f3f3f3",
            resizeTo: window 
        });
        const pixiContainer = document.getElementById("pixi-container");
        if (pixiContainer) {
            console.log("pixi container found");
            pixiContainer.appendChild(this.canvas);
        }
        //this.tank = new Tank();
        this.drawing = new Drawing();

        this.connect();
        this.setWalls();
       
        let mousePos = { x: 0, y: 0 };
        this.stage.eventMode = "static";
        this.stage.hitArea = app.screen;
        this.stage.on("mousemove", (event) => {
          mousePos.x = event.global.x;
          mousePos.y = event.global.y;
        });
        //this.tank.setMousePos(mousePos);
        //this.tank.initTank(app, window, draw);

        this.drawing.setMousePos(mousePos);
        this.drawing.initDrawing(this);

        this.gameLoop();
        // other stuff in
    }
    async connect() {
      // If running in development, the url argument needs to be specified since the server will listen on port 3000.
      // but when express serves everything, we don't need to specify the url.
      this.socket = import.meta.env.DEV
        ? io("http://localhost:3000")
        : io();
      this.socket.on("connect", () => {
        console.log(`client ${this.socket.id} connected`); 
      })  
    }

    setWalls() {
      // GLobal elements which can remain in main and passed into satellite scripts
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
      this.walls = [topwall, leftwall, rightwall, bottomwall];
      for (let wall of this.walls) {
        wall.pivot.set(wall.width / 2, wall.height / 2);
        this.stage.addChild(wall);
      }
    }

    update(time) {
      // update all the drawings
      // update all the players/tank
      // apply interpolation
      // draw.update(time);
      // tank.update(time);
      //this.tank.tickerFunc();
      this.drawing.tickerFunc();
    }
    gameLoop() {
      this.ticker.add((time) => {
        this.update(time)
      })
    }
}
async function start() {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#f3f3f3", resizeTo: window });

  // Append the application canvas to the document body
  const pixiContainer = document.getElementById("pixi-container");
  if (pixiContainer) {
    pixiContainer.appendChild(app.canvas);
  }
  // GLobal elements which can remain in main and passed into satellite scripts
  // Walls
  let walls = []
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

  

  // Mouse position
  let mousePos = { x: 0, y: 0 };
  app.stage.eventMode = "static";
  app.stage.hitArea = app.screen;
  app.stage.on("mousemove", (event) => {
    mousePos.x = event.global.x;
    mousePos.y = event.global.y;
  });

  // Handle Drawing "bullets"
  const draw = new Drawing();
  draw.setMousePos(mousePos);
  draw.initDrawing(app);

  const tank = new Tank();
  tank.setMousePos(mousePos);
  tank.initTank(app, window, draw);

  // Listen for animate update
  app.ticker.add((time) => {
    tank.tickerFunc(app, walls, time);
    draw.tickerFunc();
  });
}

// start();

export {
  TankGameApplication,
  start,
}