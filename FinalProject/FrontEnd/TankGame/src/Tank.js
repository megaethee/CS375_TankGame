import {
  // Application,
  // Asset,
  Graphics,
  GraphicsContext,
  Container,
  Color
} from "pixi.js";
// import { Drawing } from "./drawing.js";

function randomHSLA(){
    return `hsla(${~~(360 * Math.random())}, 70%,  72%, 0.8)`
}


/*
before surgery, Tank was like
Tank
├─ tracks keyboard
├─ tracks mouse
├─ computes movement/position
├─ computes collisions
├─ computes sprint
├─ computes rotation
├─ owns bullets
└─ renders graphics

Now, I want Tank to be used almost exclusively to render position data given by the server.
main.js will handle inputs and send them to the server.
I want to leave the door open for potentially adding interpolation if we end up needing it.
I also think a constructor could be nice.
I am ready to kill otherTank.js in cold blood. We had a good run of it, but it's time for it to be taken out back.
*/

// https://pixijs.com/8.x/guides/components/scene-objects/graphics#graphicscontext

export class Tank {
  // mousePos = { x: 0, y: 0 };
  stage = null;
  graphic = null; // 
  // moveDir = { x: 0, y: 0 };
  // bullets = []; // list of graphics
  // bulletsOffs = []; // list of coordinates 
  // movespeed = 2;
  // sprintCharge = 1000; 
  playerSize = 40;
  // bulletSize = 8;

  playerID = null;
  
  constructor(stage) {
    this.stage = stage;
    this.graphic = new Container(); // a graphic is a container. I could've made this a blank graphic.
    this.createGraphic();
    this.graphic.visible = false;
    this.stage.addChild(this.graphic);
    // this.nozzle = new Graphics()
    // .rect(0, 0, this.playerSize/4, this.playerSize*2)
    //     .fill("blue");
    // this.nozzle.position.set(35, 20);
    // this.nozzle.pivot.set(this.playerSize/2, this.playerSize/2);
      
  }


  createGraphic() {
    // we actually should add the nozzle to this somehow...
    this.body = new Graphics()
                    .rect(0, 0, this.playerSize, this.playerSize)
                      .fill("green"); // default color, but the goal should be get a color from the server.
    this.nozzle = new Graphics()
                    .rect(0, 0, this.playerSize/4, this.playerSize*2)
                      .fill("blue");
    this.sprintBar = new Graphics()
                      .rect(0, 0, this.playerSize/4, this.playerSize)
                        .fill("white");

    // scale both of these to player size
    this.sprintBar.position.set(
        this.playerSize * 0.75,
        this.playerSize * 0.5
    );
    this.nozzle.position.set(
        this.playerSize / 2,
        this.playerSize / 2
    );

    this.graphic.addChild(this.body);
    this.graphic.addChild(this.nozzle);
    this.graphic.addChild(this.sprintBar);
    
    // no position setting till the server tells us what position we're at.
  }

  // received a server snapshot so the whole tank can now the tank can be placed
  renderGraphic(tankData) {
    this.graphic.position.set(
        tankData.pos.x,
        tankData.pos.y
    );
    this.graphic.rotation = tankData.rotation;

    this.nozzle.rotation = tankData.turretRotation;
    this.sprintBar.scale.y = tankData.sprintCharge / 1000;
    this.graphic.visible = true;
}

  /* initTank(app) {
    // let drawBullet = false; 

    //console.log(this.player.position);
 
    // Key events
    // app.stage.eventMode = 'static';
    // app.stage.hitArea = app.screen;
    // app.stage.on('pointermove', (event) => {
    //   this.mousePos.x = event.global.x;
    //   this.mousePos.y = event.global.y; 
    // }); 

 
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
  } */

  /* have a feeling a lot of this stuff will go to the backend.
  update(app, time, walls) {
    // a lot of this function would actually be great to have as server code.
     // if here
    if (this.sprintCharge >= 1000) { 
      this.movespeed = 2; 
      this.sprintCharge = 1000;
      this.sprintBar.tint = '#ffffff';
    } else if (this.sprintCharge <= 50) {
      console.log("sprinting"); 
      this.movespeed += 0.5;
      this.sprintCharge++;
      this.sprintBar.tint = '#808080';
    } else {
      this.movespeed = 2; 
      this.sprintCharge++;
    }

    this.sprintBar.scale.y = this.sprintCharge / 1000;

    let speed =
      this.moveDir.x !== 0 && this.moveDir.y !== 0
        ? this.movespeed / 1.33
        : this.movespeed;

    let projectedPos = {
      // put speed server side
      x: this.player.position.x + speed * this.moveDir.x * time.deltaTime,
      y: this.player.position.y + speed * this.moveDir.y * time.deltaTime,
    };

    for (let wall of walls) {
      if (
        Math.abs(this.player.y - wall.position.y) <=
        this.playerSize / 2 + wall.height / 2
      ) {
        if (
          Math.abs(projectedPos.x - wall.position.x) <=
          this.playerSize / 2 + wall.width / 2
        ) {
          projectedPos.x = this.player.x;
        }
      }
      if (
        Math.abs(this.player.x - wall.position.x) <=
        this.playerSize / 2 + wall.width / 2
      ) {
        if (
          Math.abs(projectedPos.y - wall.position.y) <=
          this.playerSize / 2 + wall.height / 2
        ) {
          projectedPos.y = this.player.y;
        }
      }
    }
    let dx = this.mousePos.x - this.player.x;
    let dy = this.mousePos.y - this.player.y;

    this.player.position.set(projectedPos.x, projectedPos.y);
    this.player.rotation = -Math.atan2(dx, dy);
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
  }*/
}

