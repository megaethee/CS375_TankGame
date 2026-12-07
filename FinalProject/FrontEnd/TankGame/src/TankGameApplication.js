import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.js";
import { Tank } from "./Tank.js";
import { InputManager } from "./InputManager.js";
// I installed socket.io-client to FrontEnd/TankGame/.
import { io } from "socket.io-client";
import { LobbyState } from "./states/LobbyState.js";


// several decisions about this class came from trying to emanate structures and ideas from
// colyseus's pixijs project template.
// Check https://gameprogrammingpatterns.com/component.html out, that's guided a lot of this refactoring.
// TankGameApplication is becoming a context as described in https://refactoring.guru/design-patterns/state
// its design is in line with the State design pattern.
class TankGameApplication extends Application {
    // things that should exist no matter what state you're in, even if they're empty/unset.
    localPlayerId = null;
    drawing = null;
    walls = [];
    players = {}; // k: socketid. v: Graphics
    socket = null; // socket for this client
    inputManager = null;
    currentState = null;
    gameCode = null;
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
        this.inputManager = new InputManager();
        // set the socket
        await this.connect();
        // start gameloop immediately, though on lobbystate it will do literally nothing
        // still. if we don't start it here, we run into scenarios where a client has connected
        // with a game but the pixijs gameloop isn't ticking.
        this.gameLoop();
        this.changeState(new LobbyState());
    }

    changeState(newState) {
      this.currentState?.exit(this);
      this.currentState = newState;
      this.currentState.enter(this);
    }
    update(time) {
      // the currentState knows what we want to do every frame, so we just call that.
      this.currentState?.update(
        this,
        time,
      );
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
        ? io("http://localhost:3000", {
          withCredentials: true
        })
        : io(); // accesses port 8000
      this.socket.on("connect", () => {
        console.log(`client ${this.socket.id} connected`);
        this.localPlayerId = this.socket.id;
      })
      if (import.meta.env.DEV) {
        this.socket.on("disconnecting", () => {
          console.log(`client ${this.socket.id} is leaving`);
          if (localStorage.getItem("gameCode")) {
            localStorage.removeItem("gameCode");
          }
        })
      }
    }
    createGameWorld() {
      // makes and displays content in app.stage, starting with walls then the player's tank.
      this.setWalls();
    }
    // given a playerId, make a Tank that can be added to the stage
    addPlayer(playerId) {
      if(!this.players[playerId]) {
        const tank = new Tank(this.stage); // not doing much rn
        const tankSprite = tank.createSprite();
        this.players[playerId] = tank;
        this.stage.addChild(tankSprite);
      }
      return
    }
    getLocalTank() {
      return this.players[this.localPlayerId];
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
    console.log(wall.position);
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