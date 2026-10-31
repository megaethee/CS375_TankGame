import { Application, Graphics, Point } from "pixi.js";

async function start() {
  const app = new Application();
  await app.init({ background: "#1110ab", resizeTo: window });
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  const player = new Graphics().rect(0, 0, 40, 40).fill("green");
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

  let bullets = [];
  window.addEventListener("pointerdown", () => {
    let newBullet = new Graphics().rect(player.position.x, player.position.y, 3, 3).fill("green");
    bullets.push(newBullet);
    app.stage.addChild(newBullet);
    // let playerPos = new Point(player.position.x, player.position.y);
    // let targetPos = new Point(0, 0);
    console.log()
  });

  app.ticker.add((time) => {
    let speed = (moveX !== 0 && moveY !== 0) ? movespeed / 1.33 : movespeed;
    player.position.set(player.position.x + (speed * moveX * time.deltaTime),
      player.position.y + (speed * moveY * time.deltaTime));
  });
}

start();
