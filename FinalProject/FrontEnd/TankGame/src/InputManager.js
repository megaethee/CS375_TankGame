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
    isPressed() {
        // return any key that is pressed down.
        return Object.keys(this.keyboardState).filter((keyName) => {
            return this.keyboardState[keyName] !== false;
        })
    }

    getInputState() {
        return {
            w: this.keyboardState['w'],
            s: this.keyboardState['s'],
            a: this.keyboardState['a'],
            d: this.keyboardState['d'],
        }
    }


    // truth is I like this better than getInputState()
    // but getInputState will be a little better for retrieving all inputs we care about (eventually adding)
    // mouseclicks/shooting and what not.
    // so I'm leaving this here. We can compare the two at a later time.
    getDirectionalInputVector() {
        let keysPressed = this.isPressed();
        let x = 0, y = 0;
        // think of a x,y coordinate plane for these to represent movement.
        if (keysPressed.includes('w')) y+=1;
        if (keysPressed.includes('s')) y-=1;
        if (keysPressed.includes('a')) x-=1;
        if (keysPressed.includes('d')) x+=1;
        return {
            x,
            y
        }
    }
}