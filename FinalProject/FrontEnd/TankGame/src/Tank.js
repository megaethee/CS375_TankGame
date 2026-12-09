import {
  // Application,
  // Asset,
  Graphics,
} from "pixi.js";
// import { Drawing } from "./drawing.js";]
import { InputManager } from "./InputManager";

export class Tank {
  mousePos = { x: 0, y: 0 };
  stage = null;
  sprite = undefined;
  localState = null;
  direction = { x: 0, y: 0 };
  lastMovementVector = { x: 0, y: 0}
  bullets = []; // list of graphics
  bulletsOffs = []; // list of coordinates 
  movespeed = 2;
  sprintCharge = 1000; 
  playerSize = 40;
  bulletSize = 8;
<<<<<<< HEAD

  playerID = null;   
=======
  playerID = null;
  socket = null;
  constructor(socket) {
    this.socket = socket;
    this.localState = {
      x: 300,
      y: 200
    }
    this.playerID = socket.id;
  }
>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)

  setMousePos(x, y) {
    this.mousePos.x = x;
    this.mousePos.y = y;
  }

  initTank(app, window) {
    let drawBullet = false; 
    // Initialize tank
    this.player = new Graphics()
      .rect(0, 0, this.playerSize, this.playerSize)
      .fill("green");
    this.player.position.set(this.localState.x, this.localState.y);
    this.player.pivot.set(this.playerSize / 2, this.playerSize / 2);

    this.nozzle = new Graphics()
      .rect(0, 0, this.playerSize/4, this.playerSize*2)
      .fill("blue");
    this.nozzle.position.set(35, 20);
    this.nozzle.pivot.set(this.playerSize/2, this.playerSize/2);

    this.sprintBar = new Graphics()
      .rect(0, 0, this.playerSize/4, this.playerSize)
      .fill("white");
      this.sprintBar.position.set(30, 20);
      this.nozzle.pivot.set(this.playerSize/2, this.playerSize/2);
    
    app.stage.addChild(this.player);
<<<<<<< HEAD
    this.player.addChild(this.nozzle);
    this.player.addChild(this.sprintBar);
    //console.log(this.player.position);
 
    // Key events
    app.stage.eventMode = 'static';
    app.stage.hitArea = app.screen;
    app.stage.on('pointermove', (event) => {
      this.mousePos.x = event.global.x;
      this.mousePos.y = event.global.y; 
    }); 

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
      if (["Shift"].includes(keypress.key) && this.sprintCharge === 1000) { 
        console.log("SprintKey");
        this.sprintCharge = 0;   
      }  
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
    });
        
    // Don't need a socket.on in this case, only need the socket.on from other players to send to otherTanks
    //socket.on("tankMoved", (data) => {
=======

    this.inputManager = new InputManager(); // registers its listeners immediately. but notice I didn't put an io.emit in those listeners at all...
    // lets defer that to the update loop.

>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)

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

  handleInput() {
    // check the input data/keys the client has pressed on this frame.
    const currentMovementVector = this.inputManager.getDirectionalInputVector();
    if (this.lastMovementVector.x != currentMovementVector.x || this.lastMovementVector.y != currentMovementVector.y) {
      // emit this new movement data.
      // on the backend, this can be read as data.move.x, data.move.y
      this.socket.emit("tankMovement", {
          move: currentMovementVector,

      });
      // I'm not personally using this.moveDir... but since they still get used in Tank.update()...
      // I could just call this.lastMovementVector moveDir. But I want to connote that
      // Tank knows the last movement vector it could recognize from the client's key presses.
      this.direction.x = currentMovementVector.x;
      this.direction.y = currentMovementVector.y;
      this.lastMovementVector = currentMovementVector;
    }
  }


  // so right now update is calling  position.set after sending the projectedpos to the server.
  // the server is effectively reading from the clients.
  // I'm going to not use Tank.update() for now. I think handleInput() is actually what we want to happen on each frame for the clients.
  // I will edit update probably so that it can update the client's position solely based on a state snapshot provided by the server.
  update(app, time, walls) {
<<<<<<< HEAD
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

=======
    // every frame, we need the client's tank to update like this.
    // let's not actually draw the client until we have new data from the server telling us to do that.
    this.handleInput();

    // speed and projectedpos really shouldn't be calculated on the frontend. they should only be calculated on the backend.
    // otherwise, it's not actually an authoritative game loop running on the backend. The backend might be able to save
    // speed and movedir and projectedpos from the client. Rn our server is acting a lot like a client... it's only reading
    // data provided to it by clients and saving it to itself, but not doing much with that data. Meanwhile the client
    // actually knows how to calculate player speed currently.
    // so I'm about to take a lot of things out of this function.
    // to not break the app fully I have to leave this here but know I will remove this the second I confirm everything is still working with
    // handleInput(). 
>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)
    let speed =
      this.direction.x !== 0 && this.direction.y !== 0
        ? this.movespeed / 1.33
        : this.movespeed;
    // what we send on movement events is not the projectedPos and speed.
    // instead, we're sending the data containing the players moveX and moveY info.
    // then the server calculates speed and projected pos from there.

   

    let projectedPos = {
      // put speed server side
      x: this.player.position.x + speed * this.direction.x * time.deltaTime,
      y: this.player.position.y + speed * this.direction.y * time.deltaTime,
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
  }
}