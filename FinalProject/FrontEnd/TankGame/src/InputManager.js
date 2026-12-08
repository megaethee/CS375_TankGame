export class InputManager {
    // a lot of this is coming from
    // https://stephendoddtech.com/blog/game-design/keyboard-event-game-input-map 
    keyboardState = null;
    keyboardMappings = null;
    constructor() {
        // what key is currently pressed
        this.keyboardState = {
            w: false,
            s: false,
            a: false,
            d: false,
            Escape: false,
            Tab: false,
            Shift: false,
            c: false,
            x: false,
            z: false,
            v: false
        }
        this.mouseState = {
            position: {
                x: 0,
                y: 0
            }
        }
        this.gameKeyboardMapping = {
            direction: {
                up: "w",
                down: "s",
                left: "a",
                right: "d",
            },
            buttons: {
                menu: "Escape"
            },
        }
        this.registerInputHandlers();
    }
    registerInputHandlers() {
        window.addEventListener("keydown", (event) => {
            console.log(event.key);
            if (event.key in this.keyboardState) {
                this.keyboardState[event.key] = true;
            }
        });

        window.addEventListener("keyup", (event) => {
            console.log(event.key)
            if (event.key in this.keyboardState) {
                this.keyboardState[event.key] = false;
            }
        });
        // needs to listen for mouse clicks too
    }
    isPressed(keyName) {
        Object.keys(this.keyboardState).filter((keyName) => {
            return this.keyboardState[keyName] !== false;
        })
    }
}