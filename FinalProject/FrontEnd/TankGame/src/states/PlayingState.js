import { GameState } from "./GameState";


export class PlayingState extends GameState {
    // It's inefficient to have to send movement events everytime a key is pressed
    // If someone holds a button down, we'd have to send a tick every 16ms the button is held.
    // Instead, PlayingState can keep track of everytime a move input changes.
    lastMovement = {
        x: 0,
        y: 0
    };
    // create walls
    // create local tank
    // create remote tanks
    enter(tankGameApp){
        tankGameApp.createGameWorld();
        tankGameApp.socket.on("gameState", (state) => {
            console.log("Game state received: ");
            console.log(state);
            for(const [id, tankData] of Object.entries(state.players)) {
                if(!tankGameApp.players[id]){
                    tankGameApp.addPlayer(id);
                }
                tankGameApp.players[id].updateState(tankData);
                tankGameApp.players[id].renderPosition();
            }
        })
    }
    // draw everyone
    // what key is currently pressed?
    // tankGameApp.inputManager.keyboardState
    // assign direction to player
    // assign speed to player, moveX and moveY probably?
    update(tankGameApp, time){
        // things that should happen on every frame.
        // 1. check key presses each frame
        const currentMovement = tankGameApp.inputManager.getDirectionalInputVector();
        // 2. only send input changes. much simpler with vectors.
        //      NOTE: JSON.stringify() is important so we can actually evaluate these objects for changes.
        // if(JSON.stringify(this.lastMovement) !== JSON.stringify(currentMovement)) {
        if(currentMovement.x != this.lastMovement.x || currentMovement.y != this.lastMovement.y) {
            tankGameApp.socket.emit("movementInput", {
                move: currentMovement,
            });
            this.lastMovement = currentMovement;
        }
        // 3. wait for the server to simulate this movement on the next frame.
    }
    exit(){}
}