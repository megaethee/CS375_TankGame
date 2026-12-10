module.exports = class Tank {
  constructor(id, moveDir, rotation, projPos, movespeed) {
    this.id = id;
    this.moveDir = moveDir; 
    this.rotation = rotation;
    this.projPos = projPos; 
    this.movespeed = movespeed;
  }
}