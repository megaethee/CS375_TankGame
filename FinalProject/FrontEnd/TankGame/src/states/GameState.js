// This is meant to be an interface
// I think FrontEnd needs these relatively complex GameState classes, but Backend
// can likely do with just strings to represent the game state.
// GameState is used to determine "what should happen rn?"
// Read https://gameprogrammingpatterns.com/state.html
// and https://medium.com/@parameesupipiinduwari/finite-state-machines-in-game-development-3c12dc4d667a
// This is a rough draft for a finite state machine.
// Goal is to prevent game loop from having a comical amount of conditionals for "if you're in this state, do this(). If you're in this state, do that()"
export class GameState {
    // app must be a TankGameApp
    
    // when you first enter a gamestate
    enter(tankGameApp) {}
    // on every server tick, the gamestate should do this.
    update(tankGameApp, time) {}
    // before transitioning to a new gamestate, do this.
    exit(tankGameApp) {}
}