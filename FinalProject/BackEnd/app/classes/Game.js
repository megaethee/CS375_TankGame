class Game {
    constructor() {
        this.sockets = {};
        this.players = {}; // k: socket.id. v: player
        this.bullets = [];
        this.lastUpdateTime = Date.now();  
    }
}