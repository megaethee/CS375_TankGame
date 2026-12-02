import { GameState } from "./GameState";


export class PlayingState extends GameState {
    // create walls
    // create local tank
    // create remote tanks
    enter(tankGameApp){
        // I put a function in TankGameApplication.js that should be called here.
    }
    // draw everyone
    // what key is currently pressed?
    // tankGameApp.inputManager.keyboardState
    // assign direction to player
    // assign speed to player, moveX and moveY probably?
    update(tankGameApp, time){
        // 
        for(const player of Object.values(tankGameApp.players)) {
            player.update();
        }
    }
    exit(){}

    handleInput(app) {
        if(app.inputManager.isPressed()){

        }
    }
}