class PlayerConfig {
  //semi static 
  // Player config related to their interactions (i.e. speed/movement, zoom, etc...)
  constructor(settings) {
    // default pos is going to be (0, 0)
    // vector representing speed
    this.xVector = 0;
    this.yVector = 0;
    // speed will matter moreso for movement
    this.speed = settings.defaultSpeed;
    // in the future we can edit zoom abilities
    // this.zoom = settings.defaultZoom;
  }
}
module.exports = PlayerConfig;