//import { Application, Assets, Sprite } from "pixi.js";
import * as PIXI from "pixi.js";

(async () => {
  // Create a new application
  const app = new PIXI.Application();

  // Initialize the application
  await app.init({ background: "#1110ab", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  // Load the trail texture
  const trailTexture = PIXI.Texture.from('https://pixijs.com/assets/trail.png');
  const histX = [];
  const histY = [];
  
  const historySize = 20;

  const trailSize = 100;
  const points = [];

  // Create hiistory array
  for (let i=0; i<historySize; i++) {
    histX.push(0);
    histY.push(0);
  }

  // Create trail points
  for (let i=0; i<trailSize; i++) {
    points.push(new PIXI.Point(0, 0));
  }

  const trail = new PIXI.SimpleRope(trailTexture, points);
  trail.blendmode = PIXI.BLEND_MODES.ADD;

  app.stage.addChild(trail);

  let mousePosition = null;

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;

  app.stage.on('mousemove', (event) => {
    mousePosition = mousePosition || { x: 0, y: 0};
    mousePosition.x = event.global.x;
    mousePosition.y = event.global.y;
  });

  // Listen for animate update
  app.ticker.add((time) => {
    if (!mousePosition) return;

    histX.pop();
    histX.unshift(mousePosition.x);
    histY.pop();
    histY.unshift(mousePosition.y);

    for (let i=0; i<trailSize; i++) {
      const p = points[i];

      const ix = cubicInterpolation(historyX, (i / ropeSize) * historySize);
      const iy = cubicInterpolation(historyY, (i / ropeSize) * historySize);

      p.x = ix;
      p.y = iy;
    }

    function clipInput(k, arr)
    {
      
    }
  });
})();
