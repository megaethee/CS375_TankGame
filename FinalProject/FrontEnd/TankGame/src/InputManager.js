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
            },
            firing: false,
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

        window.addEventListener("pointerdown", () => {
            this.mouseState.firing = true;
        })
        window.addEventListener("pointerup", () => {
            this.mouseState.firing = false;
        })
        window.addEventListener("pointerMove", (event) => {
            this.mouseState.position.x = event.clientX;
            this.mouseState.position.y = event.clientY;
        })

    }
    isPressed() {
        // return any key that is pressed down.
        return Object.keys(this.keyboardState).filter((keyName) => {
            return this.keyboardState[keyName] !== false;
        })
    }

    // this may be useful if we ever decide we want to send the keypress data directly to server
    // but server rn just uses directional vectors so I have no use for this
    // if we added a menu button or a switch weapon button or something, then this may be useful.
    getInputState() {
        return {
            w: this.keyboardState['w'],
            s: this.keyboardState['s'],
            a: this.keyboardState['a'],
            d: this.keyboardState['d'],
        }
    }

    getDirectionalInputVector() {
        let keysPressed = this.isPressed();
        let x = 0, y = 0;
        // I use these x.y values for the movedir.
        // think of a x,y coordinate plane for these to represent movement.
        if (keysPressed.includes('w')) y-=1;
        if (keysPressed.includes('s')) y+=1;
        if (keysPressed.includes('a')) x-=1;
        if (keysPressed.includes('d')) x+=1;
        return {
            x,
            y
        }
    }
}