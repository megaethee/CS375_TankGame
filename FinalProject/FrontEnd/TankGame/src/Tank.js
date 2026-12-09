import {
  // Application,
  // Asset,
  Graphics,
} from "pixi.js";
// import { Drawing } from "./drawing.js";

export class Tank {
  mousePos = null;
  stage = null;
  graphics = null;
  moveDir = { x: 0, y: 0 };
  bullets = []; // list of graphics
  bulletsOffs = []; // list of coordinates 
  movespeed = 2;
  playerSize = 40;
  bulletSize = 8;

  playerID = null;
  constructor(stage) {
    this.stage = stage;
    // unused, but so we can start thinking about it...
    this.state = {
      x: 0,
      y: 0,
    }
  };

  setMousePos(mousePosition) {
    this.mousePos = mousePosition;
  }

  initTank(app, window, socket) {
    let drawBullet = false;
    // Initialize sprite, which pixi sees as a graphic.
    this.graphics = new Graphics()
      .rect(0, 0, this.playerSize, this.playerSize)
      .fill("green");
    this.graphics.position.set(300, 200);
    this.graphics.pivot.set(this.playerSize / 2, this.playerSize / 2);
    app.stage.addChild(this.graphics);
    //console.log(this.player.position);
 
    // Key events
    window.addEventListener("keydown", (keypress) => {
      if (["ArrowUp", "w", "W"].includes(keypress.key)) {
        this.moveDir.y = -1;
      } else if (["ArrowDown", "s", "S"].includes(keypress.key)) {
        this.moveDir.y = 1;
      }
      if (["ArrowLeft", "a", "A"].includes(keypress.key)) {
        this.moveDir.x = -1;
      } else if (["ArrowRight", "d", "D"].includes(keypress.key)) {
        this.moveDir.x = 1;
      }
      //if (["e", "E"].includes(keypress.key)) {
      //  drawBullet = !drawBullet;
      //}
     
      socket.emit("tankMovement", { id: this.playerID, moveDir: this.moveDir, pos: {x: this.player.graphics.x, y: this.graphics.position.y} });
    });
    window.addEventListener("keyup", (keypress) => {
      if (
        (["ArrowUp", "w", "W"].includes(keypress.key) && this.moveDir.y === -1) ||
        (["ArrowDown", "s", "S"].includes(keypress.key) && this.moveDir.y === 1)
      ) {
        this.moveDir.y = 0;
      }
      if (
        (["ArrowLeft", "a", "A"].includes(keypress.key) && this.moveDir.x === -1) ||
        (["ArrowRight", "d", "D"].includes(keypress.key) && this.moveDir.x === 1)
      ) {
        this.moveDir.x = 0;
      }
      
      socket.emit("tankMovement", { id: this.playerID, moveDir: this.moveDir, pos: {x: this.graphics.position.x, y: this.player.position.y} });
    });
    
    // Don't need a socket.on in this case, only need the socket.on from other players to send to otherTanks
    //socket.on("tankMoved", (data) => {

    //});
    // Bullets need to be taken care of by the server
    
    //let bulletSpeed = 5;
    //let bulletCooldown = false;
    //window.addEventListener("pointerdown", () => {
    //  if (bulletCooldown == true) return;
    //  if (drawBullet) {
    //    draw.grab(app);
    //    return;
    //  }
    //  let newBullet = new Graphics()
    //    .rect(
    //      this.player.position.x,
    //      this.player.position.y,
    //      this.bulletSize,
    //      this.bulletSize,
    //    )
    //    .fill("green");
    //  newBullet.pivot.set(this.bulletSize / 2, this.bulletSize / 2);
    //  let dirVect = {
    //    x: this.mousePos.x - this.player.position.x,
    //    y: this.mousePos.y - this.player.position.y,
    //  };
    //  let angle = Math.atan2(dirVect.x, dirVect.y);
    //  let offset = {
    //    x: bulletSpeed * Math.sin(angle),
    //    y: bulletSpeed * Math.cos(angle),
    //  };
    //  this.bullets.push(newBullet);
    //  this.bulletsOffs.push([
    //    offset,
    //    [this.player.position.x, this.player.position.y],
    //  ]);
    //  app.stage.addChild(newBullet);
    //  bulletCooldown = true;
    //  window.setTimeout(() => {
    //    bulletCooldown = false;
    //  }, 400);
    //});
  } 

  update(app, time, walls) {
    // a lot of this function would actually be great to have as server code.
    // if here
    let speed =
      this.moveDir.x !== 0 && this.moveDir.y !== 0
        ? this.movespeed / 1.33
        : this.movespeed;

    let projectedPos = {
      // put speed server side
      x: this.graphics.position.x + speed * this.moveDir.x * time.deltaTime,
      y: this.graphics.position.y + speed * this.moveDir.y * time.deltaTime,
    };

    for (let wall of walls) {
      if (
        Math.abs(this.graphics.y - wall.position.y) <=
        this.playerSize / 2 + wall.height / 2
      ) {
        if (
          Math.abs(projectedPos.x - wall.position.x) <=
          this.playerSize / 2 + wall.width / 2
        ) {
          projectedPos.x = this.graphics.x;
        }
      }
      if (
        Math.abs(this.graphics.x - wall.position.x) <=
        this.playerSize / 2 + wall.width / 2
      ) {
        if (
          Math.abs(projectedPos.y - wall.position.y) <=
          this.playerSize / 2 + wall.height / 2
        ) {
          projectedPos.y = this.graphics.y;
        }
      }
    }
    this.graphics.position.set(projectedPos.x, projectedPos.y);
    //console.log(this.player.position.x + ", " + this.player.position.y);
    //console.log("Current player position: " + this.player.position);

    //for (let i = 0; i < this.bullets.length; i++) {
    //  this.bullets[i].position.x += this.bulletsOffs[i][0].x;
    //  this.bullets[i].position.y += this.bulletsOffs[i][0].y;
    //  let bulletGlobalPos = [
    //    this.bullets[i].position.x + this.bulletsOffs[i][1][0],
    //    this.bullets[i].position.y + this.bulletsOffs[i][1][1],
    //  ];

    //  for (let wall of walls) {
    //    if (
    //      Math.abs(bulletGlobalPos[1] - wall.position.y) <= wall.height / 2 &&
    //      Math.abs(bulletGlobalPos[0] - wall.position.x) <= wall.width / 2
    //    ) {
    //      app.stage.removeChild(this.bullets[i]);
    //      this.bulletsOffs.splice(i, 1);
    //      this.bullets.splice(i, 1);
    //    }
    //  }
    //}
  }
}