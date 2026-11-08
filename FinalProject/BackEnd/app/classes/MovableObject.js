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
    this.direction = direction;
    this.speed = speed;
  }

  movePosition(dt) {
    this.x += dt * this.speed * Math.sin(this.direction);
    this.y -= dt * this.speed * Math.cos(this.direction);
  }
  // likely not keeping this. Provides another unique field to test with.
  getRandomColor() {
    const r = Math.floor(Math.random() * 200) + 50;
    const g = Math.floor(Math.random() * 200) + 50;
    const b = Math.floor(Math.random() * 200) + 50;
    return `rgb(${r},${g},${b})`;
  }
}
module.exports = MovableObject;