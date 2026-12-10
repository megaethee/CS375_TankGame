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
            pos: {
                x: 0,
                y: 0
            },
            leftButton: false
        };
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
        // mouse clicks
        window.addEventListener("pointerdown", () => {
            this.mouseState.leftButton = true;
        })

        window.addEventListener("pointerup", () => {
            this.mouseState.leftButton = false;
        })
        window.addEventListener("pointermove", (event) => {
            this.mouseState.pos.x = event.clientX;
            this.mouseState.pos.y = event.clientY;
        });
    }
    isPressed() {
        return Object.keys(this.keyboardState).filter((keyName) => {
            return this.keyboardState[keyName] !== false;
        })
    }
    getDirectionalInputVector() {
        let keysPressed = this.isPressed();
        let x = 0, y = 0;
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
    // server snapshot in full
    /*{
        id,
        pos: {
            x,
            y
        },
        rotation,
        turretRotation,
        sprintCharge
    }*/ 
}