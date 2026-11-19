import { Application, Assets, Sprite, Graphics, GraphicsContext, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";
import { Drawing } from "./drawing.ts";

async function start() {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#f3f3f3", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas); 

  const draw = new Drawing();
  draw.initDrawing(app);
  draw.grab(app);
  
  // Listen for animate update
  app.ticker.add((time) => { 
    //if (!mousePos) return;  
    draw.tickerFunc(); 
  });
}

start();
