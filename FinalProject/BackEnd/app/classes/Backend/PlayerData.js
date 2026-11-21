class PlayerData {
    // Player data we generally want server to know and client needs to render them right.
  constructor(playerName) {
    this.name = playerName;

    // may be useful visually, should check frontend
    // this.radius = settings.defaultSize;
    this.score = 0;
    // can add additional fields and things we want to track per player
  }
}

module.exports = PlayerData;