/*
 * Anything that has a position and movement data.
 * to start, the Player and their bullets are all MovableObjects. 
 */
class MovableObject {
    constructor(name, x, y, direction, speed) {
    this.name = name; // unique identifier field of some sort, could be a name to start or socket conn
    // position data
    this.x = x;
    this.y = y;
    // movement fields, should be null when object is still.
    //radian representing 
    this.direction = direction; // in radians
    this.speed = speed; // velocity, units per second
  }
  
  // most objects will have constant speed w/o acceleration
  updateVelocity(dt) {
    // integrate position using old speed and direction
    this.x += dt * this.speed * Math.sin(this.direction);
    this.y -= dt * this.speed * Math.cos(this.direction);
  }

  distanceTo(object) {
    const dx = this.x - object.x;
    const dy = this.y - object.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /*
  probably don't need this. setDirection would be better on the Tank class.
  setDirection(dir) {
    this.direction = dir;
  }*/
 
  // likely not keeping this. Provides another unique field to test with.
  getRandomColor() {
    const r = Math.floor(Math.random() * 200) + 50;
    const g = Math.floor(Math.random() * 200) + 50;
    const b = Math.floor(Math.random() * 200) + 50;
    return `rgb(${r},${g},${b})`;
  }
  serializeForUpdate() {
    return {
      id: this.id,
      x: this.x,
      y: this.y,
    }
  }
}
module.exports = MovableObject;