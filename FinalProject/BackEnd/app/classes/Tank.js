module.exports = class Tank {
  constructor(id, dirX, dirY, rotation, curPos, movespeed) {
    this.id = id;
    this.dirX = dirX;
    this.dirY = dirY;
    this.rotation = rotation;
    this.curPos = curPos;
    this.movespeed = movespeed;
  }
}