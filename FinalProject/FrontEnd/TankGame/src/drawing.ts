import { Application, Assets, Sprite, Graphics, Texture, Mesh, MeshRope, Shader, Point } from "pixi.js";

export class Drawing {
    // Initializing coordinate history array and points array for meshRope
    drawSize = 100;
    history = [];
    points = [];
    mousePos = null; 
    isMouseDown = false;

    loopPoints() {
        for (let i=0; i<drawSize; i++) {
            points.push(new Point(0, 0));
        }
    }
    
    initDrawing(app:Application) {
        const initPoints = loopPoints();
        const rect = new Graphics().rect(0, 0, 50, 25).fill('red'); 
        const rectTexture = app.renderer.generateTexture(rect);

        // What probably needs to be done here is for a new rope to be made on mouse down and destroyed on mouse up events. That's gonna suck, but will solve ghosting issues
        const drawRope = new MeshRope({
            texture: rectTexture,
            points,
            textureScale: 0,
        });

        app.stage.addChild(drawRope);

        
        // Mouse events
        app.stage.eventMode = 'static';
        app.stage.hitArea = app.screen;
        app.stage.on('mousemove', event => { 
        if (!isMouseDown) return; 
        mousePos = mousePos || { x: 0, y: 0 };
        mousePos.x = event.global.x;
        mousePos.y = event.global.y; 
        });
        app.stage.on('mousedown', event => {
        isMouseDown = true;
        });
        app.stage.on('mouseup', event => {
        isMouseDown = false;
        });
    }

    tickerFunc() {
        if (!mousePos) return;

        if (isMouseDown) {
            if (history.length > drawSize)
                history.pop();
            history.unshift({x: mousePos.x, y: mousePos.y});
        
            for (let i=0; i<drawSize; i++) {
                if (history[i] === undefined) return;
                points[i].x = history[i].x;
                points[i].y = history[i].y;
            }  
        }
    }
}