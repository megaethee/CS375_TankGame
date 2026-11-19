import { Application, Assets, Sprite, Graphics, GraphicsContext, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";
import { Drawing } from "./drawing.ts";
import { Tank } from "./tank.ts";

async function start() {
  const app = new Application();
  await app.init({ background: "#f3f3f3", resizeTo: window });
  document.getElementById("pixi-container")!.appendChild(app.canvas);
  // Mouse events  
  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('mousemove', event => {  
      this.mousePos = this.mousePos || { x: 0, y: 0 };
      this.mousePos.x = event.global.x;
      this.mousePos.y = event.global.y;    
  });

  const draw = new Drawing();
  draw.initDrawing(app);
  draw.grab(app); 
  

  app.ticker.add((time) => {
  
  
  });
}

start();
