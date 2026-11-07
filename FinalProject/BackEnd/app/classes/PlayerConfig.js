class PlayerConfig {
    // Player config related to their interactions (i.e. speed/movement, zoom, etc...)
  constructor(settings) {
    // definitely need a position
    this.xVector = 0;
    this.yVector = 0;
    // speed will matter for movement
    this.speed = settings.defaultSpeed;
    // not sure if this will matter graphically but
    // this.zoom = settings.defaultZoom;
  }
}
module.exports = PlayerConfig;