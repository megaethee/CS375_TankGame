module.exports = class Tank {
<<<<<<< HEAD
  constructor(id, rotation, projPos, curPos, movespeed) {
    this.id = id; 
    this.rotation = rotation;
    this.projPos = projPos;
=======
  constructor(id, dirX, dirY, curPos) {
    this.id = id;
    this.direction = {
      x: dirX,
      y: dirY
    };
>>>>>>> 24d1062 (if you run this you won't see multiple players on the same screen for the same game. There's also some variable name errors I'm fixing. I also haven't fully taken inputManager out of frontend/src/tank.js yet. But this is where I'm currently at, and I did improve a lot of the handling for when new players join.)
    this.curPos = curPos;
    this.movespeed = movespeed;
  }
}