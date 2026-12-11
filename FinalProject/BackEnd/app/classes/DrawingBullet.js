module.exports = class DrawingBullet {
    constructor(parentId, x, y, turretRotation) {
        this.parentId = parentId;
        this.x = x;
        this.y = y;
        this.angle = turretRotation;
        this.speed = 500;
        this.radius = 4; // size
        this.alive = true;
        // https://tigerabrodi.blog/trigonometry-for-game-devs-starting-from-zero
        // converting from angle (turretRotation) to direction (move vector)
        this.velocityX = Math.cos(this.angle) * this.speed;
        this.velocityY = Math.sin(this.angle) * this.speed;

    } 
    update(deltaTime) {
        this.x += this.velocityX*deltaTime;
        this.y += this.velocityY*deltaTime;
    }
}
