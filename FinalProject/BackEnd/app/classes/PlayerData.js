class PlayerData {
    // Player data we generally want server to know and client needs to render them right.
  constructor(playerName, settings) {
    this.name = playerName;
    this.locX = Math.floor(settings.worldWidth * Math.random() + 10);
    this.locY = Math.floor(settings.worldHeight * Math.random() + 10);
    // may be useful visually, should check frontend
    // this.radius = settings.defaultSize;
    this.color = this.getRandomColor();
    this.score = 0;
    // can add additional fields and things we want to track per player
  }
  // probably won't keep this in the end, I just think it'll help for distinguishing people
  // while developing.
  getRandomColor() {
    const r = Math.floor(Math.random() * 200) + 50;
    const g = Math.floor(Math.random() * 200) + 50;
    const b = Math.floor(Math.random() * 200) + 50;
    return `rgb(${r},${g},${b})`;
  }
}

module.exports = PlayerData;