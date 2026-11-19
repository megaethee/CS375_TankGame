import { Application, Graphics } from "pixi.js";

async function start() {
  const app = new Application();
  await app.init({ background: "#1110ab", resizeTo: window });
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  const playerSize = 40;
  const player = new Graphics().rect(0, 0, playerSize, playerSize).fill("green");
  player.pivot.set(playerSize / 2, playerSize / 2);
  app.stage.addChild(player);
  const movespeed = 2;
  let moveX = 0;
  let moveY = 0;

  window.addEventListener("keydown", (keypress) => {
    if (["ArrowUp", "w", "W"].includes(keypress.key)) {
      moveY = -1;
    } else if (["ArrowDown", "s", "S"].includes(keypress.key)) {
      moveY = 1;
    }
    if (["ArrowLeft", "a", "A"].includes(keypress.key)) {
      moveX = -1;
    } else if (["ArrowRight", "d", "D"].includes(keypress.key)) {
      moveX = 1;
    }
  })
  window.addEventListener("keyup", (keypress) => {
    if ((["ArrowUp", "w", "W"].includes(keypress.key) && moveY === -1) || 
      (["ArrowDown", "s", "S"].includes(keypress.key) && moveY === 1)) {
      moveY = 0;
    }
    if ((["ArrowLeft", "a", "A"].includes(keypress.key) && moveX === -1) || 
    (["ArrowRight", "d", "D"].includes(keypress.key) && moveX === 1)) {
      moveX = 0;
    }
  })

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  let mousePos = {x: 0, y: 0};
  app.stage.on('mousemove', event => {
    mousePos = mousePos || { x: 0, y: 0 };
    mousePos.x = event.global.x;
    mousePos.y = event.global.y; 
  });

  let bullets = []; //make sure to handle culling bullets when offscreen
  window.addEventListener("pointerdown", () => {
    const bulletSize = 8;
    let newBullet = new Graphics().rect(player.position.x, player.position.y, bulletSize, bulletSize).fill("green");
    newBullet.pivot.set(bulletSize / 2, bulletSize / 2);
    let playerPos = [player.position.x, player.position.y];
    // let targetPos = [];
    // get difference of points to find direction vector
    // find angle of that vector
    // find point on the circle given angle and radius movespeed
    // translate bullet based on some multiple x and y of that point
    bullets.push(newBullet);
    app.stage.addChild(newBullet);
    console.log()
  });

  app.ticker.add((time) => {
    let speed = (moveX !== 0 && moveY !== 0) ? movespeed / 1.33 : movespeed;
    player.position.set(player.position.x + (speed * moveX * time.deltaTime),
      player.position.y + (speed * moveY * time.deltaTime));
  });
}

start();
