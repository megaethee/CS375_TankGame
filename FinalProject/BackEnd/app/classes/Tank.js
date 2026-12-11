module.exports = class Tank {
  pos = {
    x: 0,
    y: 0
  };
  direction = {
    x: 0,
    y: 0
  };
  size = 40;
  //note: I have deleted currPos and projectedPos from this constructor
  // a bunch of places in main.js will be expecting these fields, and I'll have to stomp out all of them.
  constructor(id, pos) {
    this.id = id; 
    // I may get rid of rotation if I get really stuck.
    this.rotation = 0; // for body... now note, rotation can be derived from rotation.
    this.turretRotation = 0; // for turret
    this.pos = pos;
    this.moveSpeed = 80;
    this.sprintCharge = 1000;
  }

  serializeForUpdate() {
    return JSON.stringify(this);
  }
}