import { Application, } from "pixi.js";
// import { Drawing } from "./drawing.ts";
// import { Tank } from "./tank.ts";

export async function initPixi() {
    const app = new Application();
    await app.init({ width: 800, height: 600 });
    document.body.appendChild(app.canvas);
     const wallSize = 20;
    const topwall = new Graphics().rect(0, 0, 600, wallSize).fill("black");
    topwall.position.set(300, wallSize / 2);
    const leftwall = new Graphics().rect(0, 0, wallSize, 400).fill("black");
    leftwall.position.set(wallSize / 2, 200);
    const rightwall = new Graphics().rect(0, 0, wallSize, 400).fill("black");
    rightwall.position.set(600 - wallSize / 2, 200);
    const bottomwall = new Graphics().rect(0, 0, 600, wallSize).fill("black");
    bottomwall.position.set(300, 400 - wallSize / 2);
    let walls = [topwall, leftwall, rightwall, bottomwall];
    for (let wall of walls) {
        wall.pivot.set(wall.width / 2, wall.height / 2);
        app.stage.addChild(wall);
    }
    return app;
}


async function start() {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#f3f3f3", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container").appendChild(app.canvas); 

  // GLobal elements which can remain in main and passed into satellite scripts
  // Walls
 

  // Mouse position
  let mousePos = { x: 0, y: 0 };
  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('mousemove', event => {   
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

start();
