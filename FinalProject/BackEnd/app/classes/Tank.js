module.exports = class Tank {
  constructor(id, rotation, projPos, curPos, movespeed) {
    this.id = id; 
    this.rotation = rotation;
    this.projPos = projPos;
    this.curPos = curPos;
    this.movespeed = movespeed;
  }
}