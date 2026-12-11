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
        };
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
        this.lastInputVector = {
            x: 0, y: 0
        };
        this.lastMousePos = {
            x: 0, y: 0
        };
        this.angle = 0;
        this.lastMouseButton = false;
        this.registerInputHandlers();
    }
    registerInputHandlers() {
        window.addEventListener("keydown", (event) => {
            console.log(event.key);
            if (event.key in this.keyboardState) {
                this.keyboardState[event.key] = true;
            };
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
        // window.addEventListener("mousemove", (event) => {
        //     this.angle = this.calculate
        // })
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

    hasInputChanged() {
        const currentInputVector = this.getDirectionalInputVector();
        // vector from lastMousePos saved to input manager -> the current one
        const dx = Math.abs(
            this.mouseState.pos.x - this.lastMousePos.x
        );
        const dy = Math.abs(
            this.mouseState.pos.y - this.lastMousePos.y
        );
        return (
            this.lastInputVector.x !== currentInputVector.x ||
            this.lastInputVector.y !== currentInputVector.y ||
            this.lastMousePos.x !== this.mouseState.pos.x ||
            this.lastMousePos.y !== this.mouseState.pos.y
        );
    }
    commitInputs() {
        this.lastInputVector = this.getDirectionalInputVector();
        this.lastMousePos.x = this.mouseState.pos.x;
        this.lastMousePos.y = this.mouseState.pos.y;
        this.lastMouseButton = this.mouseState.leftButton
    }
    didShoot() {
        return (
            this.mouseState.leftButton === true &&
            this.lastMouseButton === false
        )    
    }
    // leaving this.
    calculateAngle(mouseX, mouseY, tankX, tankY) {
         return Math.atan2(
            mouseY - tankY,
            mouseX - tankX
        );
    }
    getMousePosition() {
        return this.mouseState.pos;
    }
}