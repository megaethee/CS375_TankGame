import { Application, Assets, Sprite, Graphics, GraphicsContext } from "pixi.js";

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

  const historyObj = { x: 0, y: 0 };
  let history = [];
  let drawSize = 10;

  const rectContext = new GraphicsContext().rect(0, 0, 10, 5).fill('red');
  let rect = new Graphics(rectContext);

  // Center the sprite's anchor point
  bunny.anchor.set(0.5);

  // Move the sprite to the center of the screen
  bunny.position.set(app.screen.width / 2, app.screen.height / 2);

  // Add the bunny to the stage
  app.stage.addChild(bunny);
  app.stage.addChild(rect);

  let mousePos = null;

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('mousemove', event => {
    mousePos = mousePos || { x: 0, y: 0 };
    mousePos.x = event.global.x;
    mousePos.y = event.global.y;
    rect.position.set(event.global.x, event.global.y);
  });
  
  // Listen for animate update
  app.ticker.add((time) => {
    histObj = new historyObj;
    histObj.x = mousePos.x;
    histObj.y = mousePos.y;
    
    history.push(histObj);
    console.log(history);

    bunny.rotation += 0.1 * time.deltaTime;
  });
})();
