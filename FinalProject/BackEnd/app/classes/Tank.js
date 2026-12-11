module.exports = class Tank {
  constructor(id, rotation, projPos, curPos, movespeed, isDead) {
    this.id = id; 
    this.rotation = rotation;
    this.projPos = projPos;
    this.curPos = curPos;
    this.movespeed = movespeed;
    this.isDead = isDead;
  }
}