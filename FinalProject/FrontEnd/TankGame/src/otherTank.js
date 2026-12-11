import {
  // Application,
  // Asset,
  Graphics,
} from "pixi.js";
// import { Drawing } from "./drawing.js";

export class OtherTank {
  mousePos = { x: 0, y: 0 };
  stage = null;
  sprite = undefined;

  bullets = []; // list of graphics
  bulletsOffs = []; // list of coordinates
  moveDir = { x: 0, y: 0};
  rotation = 0;
  pos = { x: 0, y: 0 };
  movespeed = 2;
  playerSize = 40;
  bulletSize = 8; 

  setMousePos(x, y) {
    this.mousePos.x = x;
    this.mousePos.y = y;
  }

  initOtherTank(app, pos) {
    let drawBullet = false;
    // Initialize tank 
    this.player = new Graphics()
      .rect(0, 0, this.playerSize, this.playerSize)
      .fill("red");
    
    this.player.position.set(pos.x, pos.y);
    this.player.pivot.set(this.playerSize / 2, this.playerSize / 2);

    this.nozzle = new Graphics()
      .rect(0, 0, this.playerSize/4, this.playerSize*2)
      .fill("blue");
    this.nozzle.position.set(35, 20);
    this.nozzle.pivot.set(this.playerSize/2, this.playerSize/2);
 
    app.stage.addChild(this.player);
    this.player.addChild(this.nozzle);
    //console.log(this.player.position); 
  } 

  update(app, time, walls) {
    // a lot of this function would actually be great to have as server code.
    // if here 
    //let speed =
    //  this.moveDir.x !== 0 && this.moveDir.y !== 0
    //      ? this.movespeed / 1.33
    //      : this.movespeed;
    //  
    //  let projectedPos = {
    //      x: this.pos.x + speed * this.moveDir.x * time.deltaTime,
    //      y: this.pos.y + speed * this.moveDir.y * time.deltaTime, 
    //  } 

    for (let wall of walls) {
      if (
        Math.abs(this.player.y - wall.position.y) <=
        this.playerSize / 2 + wall.height / 2
      ) {
        if (
          Math.abs(this.pos.x - wall.position.x) <=
          this.playerSize / 2 + wall.width / 2
        ) {
          this.pos.x = this.player.x;
        }
      }
      if (
        Math.abs(this.player.x - wall.position.x) <=
        this.playerSize / 2 + wall.width / 2
      ) {
        if (
          Math.abs(this.pos.y - wall.position.y) <=
          this.playerSize / 2 + wall.height / 2
        ) {
          this.pos.y = this.player.y;
        }
      }
    }
    this.player.position.x += (this.pos.x - this.player.position.x) * time.deltaTime;
    this.player.position.y += (this.pos.y - this.player.position.y) * time.deltaTime;  
    //console.log(this.rotation);
    let diff = (((this.rotation - this.player.rotation + Math.PI) % (2*Math.PI) + (2*Math.PI)) % (2*Math.PI))- Math.PI; 
    this.player.rotation += diff * time.deltaTime;
    //console.log(this.player.position.x + ", " + this.player.position.y);
  }
}