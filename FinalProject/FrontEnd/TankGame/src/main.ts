import { Application, Graphics } from "pixi.js";

function collisionCheck(playerPos: any, projectedPos: any, playerSize: number, targetPos: any, targetWidth: number, targetHeight: number) {
  console.log(playerPos, projectedPos, targetPos);
  if ((Math.abs(playerPos.x - targetPos.x) <= playerSize + targetWidth &&
    Math.abs(playerPos.y - targetPos.y) <= playerSize + targetHeight) ||
    (Math.abs(projectedPos.x - targetPos.x) <= playerSize + targetWidth &&
    Math.abs(projectedPos.y - targetPos.y) <= playerSize + targetHeight)) {
    return true;
  }
  return false;
}

async function start() {
  const app = new Application();
  await app.init({ background: "#1110ab", resizeTo: window });
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  const playerSize = 40;
  const player = new Graphics().rect(0, 0, playerSize, playerSize).fill("green");
  player.position.set(50, 50);
  player.pivot.set(playerSize / 2, playerSize / 2);
  app.stage.addChild(player);
  const movespeed = 2;
  let moveX = 0;
  let moveY = 0;

  const wallSize = 20;
  const topwall = new Graphics().rect(300, wallSize / 2, 600, wallSize).fill("black");
  const leftwall = new Graphics().rect(wallSize / 2, 200, wallSize, 400).fill("black");
  const rightwall = new Graphics().rect(600, 200, wallSize, 400).fill("black");
  const bottomwall = new Graphics().rect(300, 400, 600, wallSize).fill("black");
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
    
    let canMove = true;
    let projectedPos = [player.position.x + (speed * moveX * time.deltaTime),
      player.position.y + (speed * moveY * time.deltaTime)];
    let foobar = false;
    for (let wall of walls) {
      if (foobar == true) {
        if (collisionCheck(player.position, projectedPos, playerSize, 
          wall.position, wall.width, wall.height)) {
          canMove = false;
        }
      }
      foobar = true;
    }
    if (canMove) {
      player.position.set(projectedPos[0], projectedPos[1]);
    }

    for (let i = 0; i < bullets.length; i++) {
      bullets[i].position.x += bulletsOffs[i][0].x;
      bullets[i].position.y += bulletsOffs[i][0].y;
      let globalPos = [bullets[i].position.x + bulletsOffs[i][1][0], bullets[i].position.y + bulletsOffs[i][1][1]];
      if (globalPos[0] >= app.screen.width ||
        globalPos[0] <= 0 ||
        globalPos[1] >= app.screen.height ||
        globalPos[1] <= 0
      ) {
        app.stage.removeChild(bullets[i]);
        bulletsOffs.splice(i, 1);
        bullets.splice(i, 1);
      }
    }
  });
}

start();
