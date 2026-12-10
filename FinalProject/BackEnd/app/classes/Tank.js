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
  constructor(id, rotation, pos, moveSpeed) {
    this.id = id; 
    // I may get rid of rotation if I get really stuck.
    this.rotation = rotation;
    this.pos = pos;
    this.moveSpeed = moveSpeed;
  }

  serializeForUpdate() {
    return JSON.stringify(this);
  }
}