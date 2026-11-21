const MovableObject = require("./MovableObject");

class Bullet extends MovableObject{
  constructor(id, ownerId, x, y, direction) {
    super(
        id,
        x, 
        y, // random pos: Math.floor(Math.random() * settings.worldWidth);
        direction
     )
    this.color = this.getRandomColor();
    this.ownerId = ownerId;
  }
 
}

module.exports = Bullet;