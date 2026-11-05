import { Application, Assets, Sprite, Graphics, GraphicsContext, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";

(async () => {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#1110ab", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  // Load the bunny texture
  const texture = await Assets.load("/assets/bunny.png");

  // Create a bunny Sprite
  const bunny = new Sprite(texture);

  // Initializing coordinate history array and points array for meshRope
  let drawSize = 100;
  let history = [];
  let points = [];
  for (let i=0; i<drawSize; i++) {
    points.push(new Point(0, 0));
  }  

  const rect = new Graphics().rect(0, 0, 50, 25).fill('red'); 
  const rectTexture = app.renderer.generateTexture(rect);

  // What probably needs to be done here is for a new rope to be made on mouse down and destroyed on mouse up events. That's gonna suck, but will solve ghosting issues
  const drawRope = new MeshRope({
    texture: rectTexture,
    points,
    textureScale: 0,
  });

  // Center the sprite's anchor point
  bunny.anchor.set(0.5);

  // Move the sprite to the center of the screen
  bunny.position.set(app.screen.width / 2, app.screen.height / 2);

  // Add the bunny to the stage
  app.stage.addChild(bunny);
  app.stage.addChild(drawRope);

  let mousePos = null; 
  let isMouseDown = false;

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('mousemove', event => { 
    if (!isMouseDown) return; 
    mousePos = mousePos || { x: 0, y: 0 };
    mousePos.x = event.global.x;
    mousePos.y = event.global.y; 
  });
  app.stage.on('mousedown', event => {
    isMouseDown = true;
  });
  app.stage.on('mouseup', event => {
    isMouseDown = false;
  });
  
  // Listen for animate update
  app.ticker.add((time) => { 
    if (!mousePos) return;   
   
    if (isMouseDown) {
      if (history.length > drawSize)
        history.pop();
      history.unshift({x: mousePos.x, y: mousePos.y});
  
      for (let i=0; i<drawSize; i++) {
        if (history[i] === undefined) return;
        points[i].x = history[i].x;
        points[i].y = history[i].y;
      }  
    }
    bunny.rotation += 0.1 * time.deltaTime;
  });
})();
