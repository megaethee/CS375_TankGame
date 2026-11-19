import { Application, Assets, Graphics } from "pixi.js";
import { Drawing } from "./drawing.ts";

async function start() {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#f3f3f3", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas); 
  let mousePos = { x: 0, y: 0 };
  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('mousemove', event => {   
      mousePos.x = event.global.x;
      mousePos.y = event.global.y;    
  });
  const draw = new Drawing();
  draw.setMousePos(mousePos);
  draw.initDrawing(app);
  draw.grab(app);
  
  // Listen for animate update
  app.ticker.add((time) => { 
    //if (!mousePos) return;  
    draw.tickerFunc(); 
  });
}

start();
