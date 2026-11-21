import { Application, Graphics } from "pixi.js";

async function start() {
  const app = new Application();
  await app.init({ background: "#1110ab", resizeTo: window });
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  const playerSize = 40;
  const player = new Graphics().rect(0, 0, playerSize, playerSize).fill("green");
  player.position.set(300, 200);
  player.pivot.set(playerSize / 2, playerSize / 2);
  app.stage.addChild(player);
  const movespeed = 2;
  let moveX = 0;
  let moveY = 0;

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
  app.stage.on('mousedown', event => {
    mousePos.x = event.global.x;
    mousePos.y = event.global.y;
  });

  let bullets: any[] = [];
  let bulletsOffs: any[] = [];
  let bulletSpeed = 5;
  const bulletSize = 8;
  let bulletCooldown = false;
  window.addEventListener("pointerdown", () => {
    if (bulletCooldown == true) return;
    let newBullet = new Graphics().rect(player.position.x, player.position.y, bulletSize, bulletSize).fill("green");
    newBullet.pivot.set(bulletSize / 2, bulletSize / 2);
    let dirVect = {x: mousePos.x - player.position.x, y: mousePos.y - player.position.y};
    let angle = Math.atan2(dirVect.x, dirVect.y);
    let offset = {x: bulletSpeed * Math.sin(angle), y: bulletSpeed * Math.cos(angle)};
    bullets.push(newBullet);
    bulletsOffs.push([offset, [player.position.x, player.position.y]]);
    app.stage.addChild(newBullet);
    bulletCooldown = true;
    window.setTimeout((() => {bulletCooldown = false;}), 400);
  });

  app.ticker.add((time) => {
    let speed = (moveX !== 0 && moveY !== 0) ? movespeed / 1.33 : movespeed;

    let projectedPos = {x: player.position.x + (speed * moveX * time.deltaTime),
      y: player.position.y + (speed * moveY * time.deltaTime)};
    for (let wall of walls) {
      console.log(wall);
      if (Math.abs(player.y - wall.position.y) <= playerSize / 2 + wall.height / 2) {
        if (Math.abs(projectedPos.x - wall.position.x) <= playerSize / 2 + wall.width / 2) {
          projectedPos.x = player.x;
        }
      }
      if (Math.abs(player.x - wall.position.x) <= playerSize / 2 + wall.width / 2) {
        if (Math.abs(projectedPos.y - wall.position.y) <= playerSize / 2 + wall.height / 2) {
          projectedPos.y = player.y;
        }
      }
    }
    player.position.set(projectedPos.x, projectedPos.y);

    for (let i = 0; i < bullets.length; i++) {
      bullets[i].position.x += bulletsOffs[i][0].x;
      bullets[i].position.y += bulletsOffs[i][0].y;
      let bulletGlobalPos = [bullets[i].position.x + bulletsOffs[i][1][0], bullets[i].position.y + bulletsOffs[i][1][1]];
      if (bulletGlobalPos[0] >= app.screen.width ||
        bulletGlobalPos[0] <= 0 ||
        bulletGlobalPos[1] >= app.screen.height ||
        bulletGlobalPos[1] <= 0
      ) {
        app.stage.removeChild(bullets[i]);
        bulletsOffs.splice(i, 1);
        bullets.splice(i, 1);
      }
    }
  });
}

start();
