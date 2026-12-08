import {
  // Application,
  // Asset,
  Graphics,
} from "pixi.js";
// import { Drawing } from "./drawing.js";

export class Tank {
  mousePos = null;
  stage = null;
  graphics = undefined;

  bullets = []; // list of graphics
  bulletsOffs = []; // list of coordinates
  moveX = 0;
  moveY = 0;
  movespeed = 2;
  playerSize = 40;
  bulletSize = 8;

  constructor(stage) {
    this.stage = stage;
    // unused, but so we can start thinking about it...
    this.state = {
      x: 0,
      y: 0,
    }
  }

  createSprite() {
    this.sprite = new Graphics()
      .rect(
        0,
        0,
        this.playerSize,
        this.playerSize
      ).fill(
        "green"
      );
    this.sprite.position.set(300, 200);
    // this.sprite.pivot.set(this.playerSize / 2, this.playerSize / 2);
    return this.sprite; //stage.addChild(tank.createGraphics());
  }

  setMousePos(mousePosition) {
    this.mousePos = mousePosition;
  }

  initTank(app, window, draw) {
    let drawBullet = false;
    // Initialize tank
    this.sprite = new Graphics()
      .rect(0, 0, this.playerSize, this.playerSize)
      .fill("green");
    this.sprite.position.set(300, 200);
    this.sprite.pivot.set(this.playerSize / 2, this.playerSize / 2);
    app.stage.addChild(this.sprite);
    //console.log(this.sprite.position);

    /*
    // Key events
    window.addEventListener("keydown", (keypress) => {
      if (["ArrowUp", "w", "W"].includes(keypress.key)) {
        this.moveY = -1;
      } else if (["ArrowDown", "s", "S"].includes(keypress.key)) {
        this.moveY = 1;
      }
      if (["ArrowLeft", "a", "A"].includes(keypress.key)) {
        this.moveX = -1;
      } else if (["ArrowRight", "d", "D"].includes(keypress.key)) {
        this.moveX = 1;
      }
      if (["e", "E"].includes(keypress.key)) {
        drawBullet = !drawBullet;
      }
    });
    window.addEventListener("keyup", (keypress) => {
      if (
        (["ArrowUp", "w", "W"].includes(keypress.key) && this.moveY === -1) ||
        (["ArrowDown", "s", "S"].includes(keypress.key) && this.moveY === 1)
      ) {
        this.moveY = 0;
      }
      if (
        (["ArrowLeft", "a", "A"].includes(keypress.key) && this.moveX === -1) ||
        (["ArrowRight", "d", "D"].includes(keypress.key) && this.moveX === 1)
      ) {
        this.moveX = 0;
      }
    });*/

    // Bullets
    let bulletSpeed = 5;
    let bulletCooldown = false;
    window.addEventListener("pointerdown", () => {
      if (bulletCooldown == true) return;
      if (drawBullet) {
        draw.grab(app);
        return;
      }
      let newBullet = new Graphics()
        .rect(
          this.sprite.position.x,
          this.sprite.position.y,
          this.bulletSize,
          this.bulletSize,
        )
        .fill("green");
      newBullet.pivot.set(this.bulletSize / 2, this.bulletSize / 2);
      let dirVect = {
        x: this.mousePos.x - this.sprite.position.x,
        y: this.mousePos.y - this.sprite.position.y,
      };
      let angle = Math.atan2(dirVect.x, dirVect.y);
      let offset = {
        x: bulletSpeed * Math.sin(angle),
        y: bulletSpeed * Math.cos(angle),
      };
      this.bullets.push(newBullet);
      this.bulletsOffs.push([
        offset,
        [this.sprite.position.x, this.sprite.position.y],
      ]);
      app.stage.addChild(newBullet);
      bulletCooldown = true;
      window.setTimeout(() => {
        bulletCooldown = false;
      }, 400);
    });
  }

  updateState(serverData) {
    // you can combine this and renderPlayer into one update function.
    this.state.x = serverData.x;
    this.state.y = serverData.y;
  }

  renderPosition(interpolationAlpha=null) {
    this.sprite.position.set(this.state.x, this.state.y)
  }

  update(app, walls, time) {
    // a lot of this function would actually be great to have as server code.
    // if here
    let speed =
      this.moveX !== 0 && this.moveY !== 0
        ? this.movespeed / 1.33
        : this.movespeed;

    let projectedPos = {
      x: this.sprite.position.x + speed * this.moveX * time.deltaTime,
      y: this.sprite.position.y + speed * this.moveY * time.deltaTime,
    };

    for (let wall of walls) {
      if (
        Math.abs(this.sprite.y - wall.position.y) <=
        this.playerSize / 2 + wall.height / 2
      ) {
        if (
          Math.abs(projectedPos.x - wall.position.x) <=
          this.playerSize / 2 + wall.width / 2
        ) {
          projectedPos.x = this.sprite.x;
        }
      }
      if (
        Math.abs(this.sprite.x - wall.position.x) <=
        this.playerSize / 2 + wall.width / 2
      ) {
        if (
          Math.abs(projectedPos.y - wall.position.y) <=
          this.playerSize / 2 + wall.height / 2
        ) {
          projectedPos.y = this.sprite.y;
        }
      }
    }
    this.sprite.position.set(projectedPos.x, projectedPos.y);

    for (let i = 0; i < this.bullets.length; i++) {
      this.bullets[i].position.x += this.bulletsOffs[i][0].x;
      this.bullets[i].position.y += this.bulletsOffs[i][0].y;
      let bulletGlobalPos = [
        this.bullets[i].position.x + this.bulletsOffs[i][1][0],
        this.bullets[i].position.y + this.bulletsOffs[i][1][1],
      ];

      for (let wall of walls) {
        if (
          Math.abs(bulletGlobalPos[1] - wall.position.y) <= wall.height / 2 &&
          Math.abs(bulletGlobalPos[0] - wall.position.x) <= wall.width / 2
        ) {
          app.stage.removeChild(this.bullets[i]);
          this.bulletsOffs.splice(i, 1);
          this.bullets.splice(i, 1);
        }
      }
    }
  }
}
