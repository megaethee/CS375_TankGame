import { Application, Assets, Sprite, Graphics, GraphicsContext, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";
import { Drawing } from "./drawing.ts";

(async () => {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#f3f3f3", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  // Load the bunny texture
  const texture = await Assets.load("/assets/bunny.png");

  // Create a bunny Sprite
  const bunny = new Sprite(texture);
 
  // Center the sprite's anchor point
  bunny.anchor.set(0.5);

  // Move the sprite to the center of the screen
  bunny.position.set(app.screen.width / 2, app.screen.height / 2);
 
  // Add the bunny to the stage
  app.stage.addChild(bunny); 

  const draw = new Drawing();
  draw.initDrawing(app);
  draw.grab(app);
  
  // Listen for animate update
  app.ticker.add((time) => { 
    //if (!mousePos) return;  
    draw.tickerFunc();

    bunny.rotation += 0.1 * time.deltaTime;
  });
})();
