import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./Tank.js";
import { InputManager } from "./InputManager.js";
// I installed socket.io-client to FrontEnd/TankGame/.
import { io } from "socket.io-client";


// several decisions about this class came from trying to emanate structures and ideas from
// colyseus's pixijs project template.
// Check https://gameprogrammingpatterns.com/component.html out, that's guided a lot of this refactoring.
// TankGameApplication is becoming a context as described in https://refactoring.guru/design-patterns/state
// its design is in line with the State design pattern.
class TankGameApplication extends Application {
    // things that should exist no matter what state you're in, even if they're empty/unset.
    localTank = null;
    drawing = null;
    walls = [];
    players = {}; // k: socketid. v: Graphics
    socket = null; // socket for this client
    inputManager = null;
    currentState = null
    // I haven't found a good use for a constructor yet...
    // these four functions are what really give this class its identity.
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
        // this.tank = new Tank();
        /*
        inputManager now in a weird spot... initTank() adds listeners for keyinput.
        so if I give TankGameApplication an inputManager, there's now two of each listener.
        either now you give Tank inputManager (but this adds inputManager for every tank technically, and I intended Tank for all tanks not just the current player)
        and remove Tank's listeners, or keep the existing listeners in initTank().
        personally, I think TankGameApplication should have an inputManager to represent client.
        and initTank() shouldn't assign listeners
        That way, we can reuse Tank for everyone and don't need an extra OtherTank.js class.
        this.inputManager = new InputManager();
        if (this.inputManager.isPressed("W")) {
          this.localTank.moveY = -1;
        }
        */
        

        // set the socket
        await this.connect();
        // start gameloop immediately, though on menustate it will do literally nothing
        // still. if we don't start it here, we run into scenarios where a client has connected
        // with a game but the pixijs gameloop isn't ticking.
        // this.gameLoop();
        // this.changeState(new MenuState());
    }


    gameLoop() {
      this.ticker.add((time) => {
          this.update(time);
      });
    }

    async connect() {
      // If running in development, the url argument needs to be specified since the server will listen on port 3000.
      // but when express serves everything, we don't need to specify the url.
      this.socket = import.meta.env.DEV
        ? io("http://localhost:3000")
        : io(); // accesses port 8000
      this.socket.on("connect", () => {
        console.log(`client ${this.socket.id} connected`); 
      })
    }
    createGameWorld() {
      //makes and displays content in app.stage, starting with walls then the player's tank.
      this.setWalls();
      this.drawing = new Drawing();
      this.localTank = new Tank();
      // createGraphics calls this.stage.addChild(this.localTank.graphics);
      this.drawing.initDrawing(this);

      this.localTank.initTank(
        this,
        window,
        this.drawing
      );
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
}
async function start() {
  // Create a new application
  const tankGameApp = new TankGameApplication();

  // Initialize the application
  // await app.init({ background: "#f3f3f3", resizeTo: window });

  // // Append the application canvas to the document body
  // const pixiContainer = document.getElementById("pixi-container");
  // if (pixiContainer) {
  //   pixiContainer.appendChild(app.canvas);
  // }

  await tankGameApp.init();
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