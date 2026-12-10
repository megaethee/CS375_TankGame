module.exports = class Tank {
  constructor(id, dirX, dirY, curPos) {
    this.id = id;
    this.direction = {
      x: dirX,
      y: dirY
    };
    this.curPos = curPos;
    this.movespeed = movespeed;
  }
}